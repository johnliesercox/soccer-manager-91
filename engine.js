'use strict';
// =====================================================================
//  MPSM Remake - game engine (UI-agnostic)
// =====================================================================

// ---------- RNG ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// The game's random numbers. With the substitution rules off, as always: one stream for the page, Math.random until a seed is
// given (the same numbers as mulberry32(seed)), and not kept in a saved game. Stage S, the S-d reload correction (MATCHDAY-STAGE-S-D-
// RELOAD.md): with the rules on, a game has its own stream, kept in the game (state.subs.rng, the generator's whole state), so that
// a game saved at any point and loaded again, in this page or another, goes on with exactly the numbers it would have had: the same
// crowds, money, draws and weekly events. It carries on the same sequence the shared stream would have given, so a game played
// straight through is unchanged. rngGame is the game being played (set by every engine function given a game).
let rngA = null, rngGame = null, rngOwn = false;   // rngOwn: whether the game being played uses its own numbers, settled when it is handed to the engine (so never part way through a week: an upgraded game's season end is played as before)
function rngNext(a){ let t = Math.imul(a ^ a>>>15, 1 | a); t = t + Math.imul(t ^ t>>>7, 61 | t) ^ t; return ((t ^ t>>>14)>>>0)/4294967296; }
function rand(){
  const S = rngOwn && rngGame.subs;   // (only once the rules are in force: an upgraded game plays the rest of its season exactly as before)
  if (S && S.rng!==undefined){ S.rng = (S.rng + 0x6D2B79F5)|0; return rngNext(S.rng); }
  if (rngA===null) return Math.random();
  rngA = (rngA + 0x6D2B79F5)|0; return rngNext(rngA); }
function seedRng(s){ rngA = s|0; }
function rngUse(state){ if (state && state.players && state.clubs){ rngGame = state; rngOwn = subsOn(state); } }
function rInt(a,b){ return a + Math.floor(rand()*(b-a+1)); }
function rNorm(m,sd){ const u=1-rand(), v=rand(); return m + sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function pick(arr){ return arr[Math.floor(rand()*arr.length)]; }
function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
function poisson(lambda){ const L=Math.exp(-lambda); let k=0,p=1; do{ k++; p*=rand(); }while(p>L); return k-1; }
function clamp(x,a,b){ return Math.max(a,Math.min(b,x)); }
function round500(x){ return Math.round(x/500)*500; }

// ---------- Tunables ----------
const CFG = {
  WEEKS: 42,
  CUPS: {
    lc: { name:'League Cup', short:'Lg Cup', weeks:[3,7,11,15,19,23], prize:[3000,6000,15000,30000,60000,150000], runnerUp:60000, finalAtt:30000, finalTicket:8 },
    fa: { name:'FA Cup', short:'FA Cup', weeks:[26,30,34,37,40,42], prize:[5000,10000,25000,50000,100000,250000], runnerUp:100000, finalAtt:40000, finalTicket:10 },
  },
  ST_HOLDER_WALKUP: 0.7,    // fraction of season-ticket holders who would have paid on the gate anyway
  LOAN_RATE: 0.12,
  LOAN_WEEKS: 36,
  EVENT_TV: {0:0, 1:150000, 2:60000, 3:25000, 4:12000},
  DIV_MEAN: {1:72, 2:60, 3:48, 4:36},
  SKILL_SD: 7,
  PRESTIGE_SKILL_SPREAD: 0.7,     // +/- per prestige idx within division
  BASE_GOALS: 1.22,
  HOME_ADV: 1.2,
  CUP_HOME_UNDERDOG: 1.25,
  AWAY_ADV: 0.82,
  MID_K: 2.0,                      // possession battle sharpness
  POSS_POW: 0.8,
  ATTDEF_POW: 1.2,
  MATCH_NOISE: 0.15,
  LATE_EQUALISER: 0.10,
  UNIT_POW: 0.6,                   // diminishing returns on unit size (the rule up to 1.7.1; still used below the smallest formation unit, and whenever TACTICS.on is false)
  // ---- Tactics (Milestone 1). A plan is four settings, each -1, 0 or +1, and every adjustment below is "times one" at 0,
  // so a match between two all-Balanced 4-4-2 sides is drawn exactly as it was in 1.7.1. No setting draws a random number.
  TACTICS: {
    on: true,                      // false: the match rules of 1.7.1 exactly (no plans, the old formation scaling, nothing extra recorded)
    computer: true,                // false: computer managers play all-Balanced
    // the formations, rebalanced: what a unit of that many men is worth against the usual four defenders, four midfielders, two forwards
    UNIT: { DEF: {3:0.822, 4:1, 5:1.204}, MID: {3:0.905, 4:1, 5:1.105}, FWD: {1:0.875, 2:1, 3:1.143} },
    // mentality: attacking lifts the attack and opens the defence; defensive the reverse
    ATT_UP: 0.10, DEF_DOWN: 0.09, ATT_DOWN: 0.09, DEF_UP: 0.10,
    // passing: how much the share of the ball counts for a side's chances (short: more, direct: less), and how it meets the other side's pressing
    PASS_POSS: 0.45, PASS_PRESS: 0.02,
    // pressing: high wins more of the ball and leaves room behind, costs legs and bookings; low the reverse
    // (a high press costs each player one more fitness point a match. A low press saves none: when it saved one it was worth nearly
    // two points a season left on at a club with no physio, more than any setting is allowed to be worth. See TACTICS-SLICE-1.md.)
    PRESS_MID: 0.04, PRESS_DEF_HI: 0.051, PRESS_DEF_LO: 0.051, PRESS_FIT_HI: 1, PRESS_FIT_LO: 0, PRESS_CARD: 0.2,
    // shooting: on sight is more hit and miss, better against a side sitting deep, and gives midfielders more of the goals; working it in the reverse
    SHOOT_SD: 0.4, SHOOT_BLOCK: 0.021, SHOOT_MID: 0.25, SHOOT_FWD: 0.10,
    // a computer manager attacks at home when clearly the stronger and defends away when clearly the weaker (the two sides' strength as a ratio)
    // and answers a different number of midfielders with his passing (AI_COUNT; planFor says why)
    AI_ATTACK: 1.03, AI_DEFEND: 0.97, AI_NEUTRAL: 0.05, AI_COUNT: true,
  },
  CAPACITY: {1:[45000,20000], 2:[30000,12000], 3:[16000,7000], 4:[10000,4000]},
  FILL: {0:0.7, 1:0.65, 2:0.52, 3:0.47, 4:0.43},
  DEMAND: {1:21000, 2:10800, 3:5600, 4:3000},   // typical home crowd for a mid-table club in each division
  SUPPORT_BLEND: 0.5,                             // how fast a club's support moves toward its division each season
  TICKET: {0:8, 1:7, 2:6.5, 3:6, 4:5},      // the going rate in each division (0 = Europe)
  TICKET_ELASTICITY: 1.3,                     // demand falls this fast as price rises above the going rate
  TICKET_MIN: 2, TICKET_MAX: 30,
  TV: {0:0, 1:200000, 2:250000, 3:175000, 4:60000},
  SPONSOR_BASE: {0:0, 1:250000, 2:110000, 3:45000, 4:20000},
  PRIZE_TOP: {1:300000, 2:100000, 3:40000, 4:20000},
  PRIZE_BOT: {1:20000, 2:8000, 3:4000, 4:2000},
  PROMO_BONUS: {3:40000, 2:100000, 1:250000}, // keyed by division promoted INTO
  GROUND_COST_PER_SEAT: 0.06,
  OVERDRAFT_TURNOVER: 0.5,   // the bank lends up to half a season's gate and TV income
  OVERDRAFT_MIN: 100000,
  INTEREST_WEEKLY: 0.0025,
  DEPOSIT_WEEKLY: 0.001,
  START_BALANCE: {1:[1500000,400000], 2:[500000,120000], 3:[200000,50000], 4:[120000,30000]},
  WAGE_A: 0.00067, WAGE_P: 3.56,
  VALUE_MULT: 200,
  SUMMER_WEEKS: 10,
  INJURY_BASE: 0.025,
  CARD: { yellow:{GK:0.02, DEF:0.14, MID:0.12, FWD:0.08}, second:0.25, straightRed:0.004, yellowBans:[5,10,15], redBan:[1,3] },
  FREE_AGENT_CAP: 60,
  CONTRACT_YEARS: [1,4],
  CONTRACT_WINDOW_WEEK: 20,          // from this week a player in his final year starts to worry
  FREE_AGENT_WEEKS: 12,              // unsigned free agents leave the league after this many weeks of a season
  RELEASE_PAYOFF: 0.5,               // share of remaining contract paid when you release a player
  ACADEMY_COST: [0, 60000, 180000, 450000],
  ACADEMY_WEEKS: [0, 6, 10, 14],
  ACADEMY_INTAKE: [1, 2, 3, 4],
  YOUTH_DEV: [0.5, 1, 1.5, 2],
  YOUTH_WAGE: 40,
  RESERVES_CAP: 10,
  RESERVES_MAX_AGE: 21,
  MORALE_START: 65,
  MORALE_REVERT: 0.05,
  UNSETTLE_CHANCE: 0.03,
  RESALE_WEEKS: 26,          // a club will not entertain bids for a player this soon after signing him
  STAFF_WAGE: [80, 250, 600, 1200],
  STAFF_DIV_MULT: {0:3, 1:3, 2:2, 3:1.4, 4:1},
  COACH_MULT: [0.4, 1, 1.6, 2.4],
  PHYSIO_INJ_CHANCE: [1.2, 1, 0.9, 0.75],
  PHYSIO_INJ_LEN: [1.3, 1, 0.75, 0.5],
  PHYSIO_RECOVERY: [0, 1, 2, 4],
  SCOUT_LIST: [6, 8, 10, 12],
  TRAIN_BASE: 0.03,
  TRAIN: { light:{gain:0.5, fit:3, inj:0}, normal:{gain:1, fit:0, inj:0}, hard:{gain:1.7, fit:-2, inj:0.01} },
  // Training focus and the priority player (milestone 2, slice 1). The coach has a fixed amount of attention each week. A focus
  // gives each man of the chosen group FOCUS times the chance he would have had, and the priority player PRIORITY times his; the
  // rest of the squad then share what is left, equally, so that the squad's total chance of improving is exactly what it would
  // have been with no choice made (less COST when a focus is set). If that would leave the rest with less than FLOOR of their
  // usual chance, they get FLOOR and the favoured men are scaled down instead. So a choice moves training from one man to
  // another and never adds to it. A club with no focus and no priority player takes the old line of code untouched, which is
  // how "identical to 1.8.0" is kept. on:false plays the 1.8.0 rules outright.
  TRAINING: { on: true,
    FOCUS: { GK: 2, DEF: 1.5, MID: 1.5, FWD: 1.5 },   // a goalkeeper's share is doubled: there are only two of them
    COST: 0.05,          // a focus costs this much of the squad's total: the price of specialising
    PRIORITY: 2,         // the priority player's share
    PRIORITY_FIT: 1,     // extra sessions tire him: fitness he fails to recover in a week of them
    FIT_MIN: 70,         // under this he is rested: no extra coaching that week, and no cost
    FLOOR: 0.4,          // nobody's chance falls below this much of what it would have been
    CAP: 0.20 },         // no man's chance in a week is above this (the most today is 0.1224: Hard with the best coach)
  // Position retraining (milestone 2, slice 3a). The priority player's place does one job at a time: extra coaching, or learning
  // one other outfield position. Learning is a fixed amount of work, done at a pace set by the coach, the player's age and the
  // training intensity, with no luck in it. Until the work is done he is worth in that position what he always was; once it is
  // done he is worth AS of his skill there, for good. His natural position stays his best, a learned position never lowers what
  // he was already worth, and nothing here touches his skill, his potential, his value or his wage. Goalkeepers neither learn
  // nor are learned. A game in which nobody has learned a position plays exactly as it did before. on:false ignores all of it.
  RETRAIN: { on: true,
    AS: { near: 0.95, far: 0.90 },         // what a learned position is worth, as a share of his skill: the next line 95%, the far line 90% (John, 27 November 2026, on the measured results; unlearned they are 0.85 and 0.70)
    WORK: { near: 12, far: 20 },           // weeks of work at an Average coach, on Normal, aged 24 to 29: the next line, the far line
    COACH: [0.6, 1, 1.3, 1.6],             // the pace by the coach's grade
    AGE: [[23, 1.2], [29, 1], [99, 0.8]],  // the pace by age: 23 and under, 24 to 29, 30 and over
    PACE: { light: 0.75, normal: 1, hard: 1.25 } },   // the pace by training intensity
  // ---- Corrections to the old game, each behind its own switch so that the older rules can still be reproduced exactly. ----
  // ET_GOALS_ONCE (29 November 2026, approved by John as a deliberate exception to "identical to the engine before"): from 1.5.0 a
  // goal scored in extra time of a tie settled in one match (the two domestic cups and a European final) was added TWICE to the
  // scorer's season goals: creditExtraTime added it, and playMatch then added one for every scorer again. With the switch on it is
  // added once. Nothing reads a player's season goals to decide anything (it is shown on his page and in the top scorers list), so
  // no result, scorer, minute, table or cup changes: only that counter. A game already under way keeps what it had counted; the
  // counter is right from the next match and starts from nought each season as it always did. Both rules switches turn it off.
  // FREE_AGENT_COUNTERS (29 November 2026, approved by John as an intentional change from the engine before): when a season turned,
  // every player's appearances, goals, bookings and dismissals for the season were set back to nought by going through the clubs'
  // squads, so a player WITHOUT a club at that moment (his contract had just run out, or he had been released) kept last season's.
  // If a club then signed him he began the new season with them: "33 apps, 9 goals" in week 1, a place in the new season's top
  // scorers, a ban after his first booking if he had carried four, and the standing of a regular before he had played. With the
  // switch on, a free agent's four counters are set to nought at the season's turn like everyone else's. Nothing else of his is
  // touched (his age, skill, fitness, injury and any ban still to serve are as the old game left them), no random number is drawn,
  // and no rule of the match, of bans or of contracts is changed. UNLIKE THE EXTRA-TIME CORRECTION THIS ONE CAN CHANGE THE COURSE
  // OF A GAME: bookings decide bans (at 5, 10 and 15) and appearances decide whether a player counts as a regular, so from the
  // week such a player's carried figures would first have mattered the game goes its own way. A game already under way keeps
  // whatever it holds; nothing is rewritten when a save is opened. Both rules switches turn it off.
  FIXES: { ET_GOALS_ONCE: true, FREE_AGENT_COUNTERS: true },
  // Stage Q, Q-b5e (approved by John, 18 December 2026, 11:22; MATCHDAY-STAGE-Q-B5E-DECISIONS.md): five rule changes, each with its
  // own switch, on in every build. With all five off (and a game made without the starting youth players, an option of newGame)
  // the game is the game approved at Q-b5d and writes none of the new fields; the test switch qb5d in a page's address does that.
  //   SEARCH       UI13 with Q33: a Useless scout's five fixed for the week, no game random number drawn; Excellent lists every match
  //   LEDGER       UI17: the latest 400 movements kept instead of 200
  //   SAFETY       UI18: safety work at 15p a seat a point; starting safety 60 + 25 x prestige / 64, plus or minus 8; Fallen giant 50
  //   STAFF_WEEK   UI21 with Q32: each role paid for the week at the highest grade employed during it
  //   YOUTH_COACH  UI21 with Q32: the summer intake goes by the season's average grade of youth coach, each week at the grade paid for
  // and, kept with them so that the same switches give the game of Q-b5d:
  //   NO_YOUTH_WAGE  Q38 (Stage Q, Q-d1; John, 22 December 2026, 17:04, Option 2, a specifically authorised exception to the feature
  //                  freeze; MATCHDAY-STAGE-Q-C4-APPROVAL.md, section 4): a club with no youth coach pays no youth coach wage (£0
  //                  instead of the lowest grade's £80, times the division's rate). Every other grade and every other role is paid
  //                  as before; the highest grade employed in a week is still what that week costs (STAFF_WEEK); the youth coaching
  //                  record and the intake are untouched. It applies from the next week settled: nothing already paid is changed.
  QB5E: { SEARCH: true, LEDGER: true, SAFETY: true, STAFF_WEEK: true, YOUTH_COACH: true, NO_YOUTH_WAGE: true },
  START_YOUTH: true,   // UI22: whether the New game screen gives the two starting youth players (an option of newGame); the test switches turn it off
  LEDGER_KEEP: [200, 400],   // movements kept for each club with a human manager: [rule off, rule on] (UI17)
  // ---- Opposition scouting (milestone 3, stage 3). INFORMATION ONLY: see scoutReport. ----
  // LINE: one of their lines is called stronger or weaker than yours when it is this share above or below it (0.04: about three
  // points of skill on a line); otherwise level. WHOLE: the same for the side as a whole (sidePower, the weight the match gives
  // to midfield, attack and defence): 0.03, the margin by which a computer club itself decides to attack or to sit back. FORM_MIN: a player is "in form" only with at least this many rated matches among
  // his last five; FORM_N: how many of them are named. GRADE: the least grade of scout (0 Useless to 3 Excellent) that reports each
  // thing. Both rules switches turn scouting off.
  // The grades are John's of 30 November 2026 (his "Option B": the line-by-line comparison comes with a Good scout, not an Average one,
  // "a more meaningful progression between scouting grades"). KEEP: how many of a club's latest results are kept for a report.
  SCOUTING: { on: true, LINE: 0.04, WHOLE: 0.03, FORM_MIN: 3, FORM_N: 3, KEEP: 5, GRADE: { results: 1, missing: 1, whole: 1, lines: 2, style: 2, plan: 3, form: 3 } },   // plan: their mentality for the match
  // ---- Match statistics, ratings and player records (milestone 3, stage 1). A RECORD ONLY. ----
  // After the week's matches are settled the engine writes down, once, for every match: what each side's play was worth before
  // luck; shots and shots on target; who made each goal; a rating from 1 to 10 for every player who started; the player of the
  // match. And it keeps each first-team player's season: matches, goals, assists, shots, his ratings and his last five.
  // Nothing reads any of it to decide anything (not morale, value, wages, transfers, selection or the computer managers), and it
  // never draws from the game's own run of luck: shots and assists come from a separate source seeded by the match itself. So a
  // game plays exactly as it did, result for result. on:false writes nothing at all.
  // The figures below are the ones John approved on 29 November 2026 with their measurements (RATINGS-STAGE-1.md and
  // tools/records-balance.js): the rating rule, the middle setting between the play and the result, an assist at 0.70 beside a
  // goal's 0.75, and the rules for shots, shots on target and assists. Do not change them without bringing him measured results.
  //
  // What is what. The rating's team figures (chances made and held against what was expected, goals against chances faced, the
  // result against what was expected) are the simulation's own: they are what the match was decided by. Goals, cards and who
  // played where are its own too. SHOTS AND ASSISTS ARE NOT: the simulation does not play out a shot or a pass. They are
  // supplementary statistics, drawn once from the match's chances and its goals by the fixed rules below, so that they always
  // agree with the score (shots on target are never fewer than goals nor more than shots; nobody makes his own goal).
  RECORDS: { on: true,
    // shots: a side has its goals plus the shots that were not goals. All told they average BASE + PER_XG for each goal its
    // chances were worth on the day (so shots follow the chances, not the luck of the finishing); chances worth more than KNEE
    // goals add shots at only OVER of that rate (a one-sided tie brings better chances more than many more of them); more when
    // the side shoots on sight and fewer when it works the ball in (STYLE); and EXTRA more over extra time.
    // TARGET of the shots that were not goals were on target (a little fewer when shooting on sight).
    SHOTS: { BASE: 5.6, PER_XG: 5.5, KNEE: 2.5, OVER: 0.4, STYLE: 0.15, TARGET: 0.27, TARGET_STYLE: 0.15, EXTRA: 0.3 },
    // assists: NONE of goals have no assist (a penalty, a rebound, a run on his own). Otherwise a team-mate on the pitch is
    // drawn, by his line's weight (W) and his effective skill raised to POWER; a direct passing game brings more from the back.
    ASSIST: { NONE: 0.28, W: { GK: 0.03, DEF: 0.85, MID: 3.0, FWD: 3.8 }, POWER: 2, DIRECT_DEF: 0.3, DIRECT_GK: 1.0 },
    // the rating: BASE (and the line's own start), moved by the parts below (see rateMatch). LINE is how much of each team
    // figure reaches each line. A forward starts lower because goals are expected of him: a blank day is a poorer day for a
    // forward than for a defender. The starts are set so that every line averages the same over a season.
    RATING: { BASE: 6.0, MAKE: 4.0, HOLD: 4.0, CLIP: 0.5, KEEP_CLIP: 2.5, RESULT: 0.18,
      LINE: { GK: { base: 0.04, make: 0, hold: 0.5, keep: 0.35 }, DEF: { base: 0.01, make: 0.1, hold: 0.8, keep: 0.1 }, MID: { base: 0.01, make: 0.5, hold: 0.5, keep: 0 }, FWD: { base: -0.17, make: 0.9, hold: 0.1, keep: 0 } },
      GOAL: [0.75, 0.6], GOAL_MAX: 2.55, ASSIST: [0.7, 0.4], ASSIST_MAX: 1.5, CLEAN: { GK: 0.45, DEF: 0.5, MID: 0, FWD: 0 },
      YELLOW: 0.3, RED: 1.5, CONDITION: 6.0, CONDITION_CLIP: 0.5 },
    FORM: 5,
    // ---- Penalties, direct free kicks and the shoot-out (milestone 4, stage B1). A RECORD ONLY, written with the rest. ----
    // After the shots, the assists and the ratings of a match have been written exactly as before, the engine notes: which of
    // its goals were penalties and which were direct free kicks; any penalty that was not scored; the direct free kicks at goal
    // that were not scored; and, where a tie was settled on penalties, the shoot-out kick by kick. See setPieces() and shootOut().
    // What it can never change. It draws from a THIRD source of luck, seeded by the match and separate from the game's own and
    // from the one the shots and assists use, and it is drawn last: so every result, scorer, minute, card, injury, shot, shot on
    // target, assist, rating and player of the match is what it was without it, and the game's own run of luck is not touched.
    //   A penalty or free-kick GOAL is one of the official goals, noted. Only a goal that already has no assist can be noted
    //   (ASSIST.NONE of goals have none: "a penalty, a rebound, a run on his own"), so no assist is ever taken away.
    //   A penalty or free kick NOT scored is one of its taker's recorded shots that were not goals: saved, one of his shots on
    //   target; off the woodwork, wide, over or into the wall, one of his other shots. So shots never grow.
    //   Nobody takes part after he has been sent off; a foul tied to a booking or a dismissal is that player's; a penalty's foul
    //   is inside the area and a free kick's outside it; and no two of these, and no goal, share a minute.
    //   The shoot-out is drawn until it is one the official winner wins: the winner is the game's own and is never changed.
    // The figures are PROVISIONAL (John, 4 December 2026: about 8 goals in 100 from penalties, about 3 in 100 from direct free
    // kicks, about 1 penalty in 5 not scored: "starting points, not fixed requirements"). tools/setpiece-balance.js measures them.
    // on:false writes none of it: the record is then the Milestone 3 record to the letter.
    SETPIECE: { on: true,
      // of the goals that can be noted (no assist, and a minute with room for it), the share noted as a penalty and as a direct
      // free kick, before the weights below. They are set so that about 8% and about 3% of ALL goals come out noted.
      PEN: 0.185, FK: 0.090,
      CARD: 12,               // a goal with a card for the other side in its minute or the minute before: that much likelier to be noted, and the card is its foul
      TAKER: 5,             // the side's own taker (its best by the weights below, on the pitch) scoring it: that much likelier
      PEN_BY: { FWD: 1.0, MID: 1.0, DEF: 0.55, GK: 0.3 }, FK_BY: { FWD: 0.9, MID: 1.3, DEF: 0.7, GK: 0 },   // who takes them
      PEN_GOALS: 0.084, MISS: 0.20,                      // penalties not scored: MISS of all penalties, following a side's chances on the day
      PEN_MAX: 3,                                        // and never more penalties than this in one match (a fourth is left as the plain goal, or the plain shot, it was)
      PEN_OUT: [0.64, 0.10, 0.26],                       // a penalty not scored: saved, off the post or bar, wide or over
      FK_SHOTS: 0.056,                                   // of a side's shots that were not goals, the share that were direct free kicks
      FK_MAX: 4,                                         // and never more of them than this for one side
      FK_OUT: [0.28, 0.06, 0.32, 0.34],                  // a free kick not scored: saved, off the post or bar, wide or over, into the wall
      LINK_PEN: 0.30, LINK_FK: 0.28,                     // one not scored is tied to a booking or dismissal of the other side this often, where there is one
      KEEPS: 0.75,                                       // the side's own taker takes one that is not scored this often, when he has a shot it can be
      HANDBALL_PEN: 0.14, HANDBALL_FK: 0.10,             // given for handball and not for a foul
      FOUL_PEN: { DEF: 6, MID: 2, GK: 1.2, FWD: 0.4 }, FOUL_FK: { DEF: 5, MID: 4, FWD: 0.8, GK: 0 },   // who gives it away
      FOULED: { FWD: 3, MID: 2, DEF: 0.5, GK: 0 },       // who is fouled
      // the shoot-out: who is likelier to score, and the order a side sends its men up (its best first, the goalkeeper late)
      SO_SCORE: { FWD: 0.79, MID: 0.77, DEF: 0.70, GK: 0.62 }, SO_ORDER: { FWD: 1.0, MID: 0.95, DEF: 0.8, GK: 0.5 }, SO_OUT: [0.70, 0.08, 0.22] } },
  SEAT_COST: 120,
  BUILD_WEEKS: 10,
  SAFETY_COST_PER_SEAT: 0.4,   // the price with the Q-b5e safety rule off
  SAFETY_QB5E: { COST_PER_SEAT: 0.15, START: [60, 25], GIANT: 50 },   // UI18 (Q-b5e): 15p a seat a point; a start of 60 + 25 x prestige / 64, plus or minus 8; a Fallen giant at 50
  SAFETY_DECAY: 0.25,
  CROWD_TROUBLE_BELOW: 45,
  SAFETY_RESTRICT_BELOW: 25,
  EURO: {
    legWeeks: [[5,8],[13,17],[21,25],[29,33]],
    finalWeek: 38,
    crowdMult: 1.3,
    comps: {
      ec:   { name:'European Cup',      short:'Euro Cup', size:32, prize:[100000,150000,250000,400000,1000000], runnerUp:400000, finalAtt:70000, finalTicket:15 },
      cwc:  { name:"Cup Winners' Cup",  short:'CWC',      size:16, prize:[150000,250000,400000,600000],         runnerUp:250000, finalAtt:45000, finalTicket:12 },
      uefa: { name:'UEFA Cup',          short:'UEFA Cup', size:16, prize:[120000,200000,300000,500000],         runnerUp:200000, finalAtt:45000, finalTicket:12 },
    },
  },
  CONF_START: 55,
  CONF_REVERT: 0.03,
  SACK_CONF: 5,
  OVERDRAFT_SACK_WEEKS: 8,
  // ---- Stage D (milestone 4): the officials' record. John's plan of 9 December 2026 (MATCHDAY-STAGE-D-PLAN.md), approved at 14:43.
  // Offsides and disallowed goals are noted in the match record by a record-only pass of their own (incidentsOf), from each match's
  // own numbers: never the game's random numbers, never a result, a scorer, a card, an injury, a shot or a statistic of the game.
  // The rates are John's provisional starting figures, not quotas: about 4 to 6 offsides a match (more against a side that plays a
  // High line, and for a side that plays it long and attacks), a disallowed goal about one match in twelve, a quarter of those for
  // a foul on the goalkeeper. on: false gives the record exactly as at the close of Stage S.
  INCIDENTS: { on: true,
    OFFSIDE: 2.45,                    // offsides a side a match, before the weights below (both sides: about 4.9)
    HIGH: 0.38, LOW: -0.22,           // the other side's line: so much more for each step of its pressing up (High), less down (Low)
    DIRECT: 0.18, ATTACK: 0.12,       // this side's passing (direct) and mentality (attacking)
    TRAP: 0.12, TRAP_HIGH: 0.50,      // the share caught by a line stepping up together: a little anyway, much more against a High line
    KINDS: { through: 0.36, long: 0.20, cross: 0.20, flick: 0.14, freekick: 0.10 },   // how the ball was played to him
    LONG_DIRECT: 0.12,                // a long ball that much likelier for each step of direct passing
    BY: { FWD: 6, MID: 1.6, DEF: 0.25, GK: 0 },   // who is caught
    DISALLOWED: 0.0435,               // disallowed goals a side a match, at a side's average chances (both sides: about one in twelve)
    DG_BY: { FWD: 6, MID: 2.2, DEF: 1.2, GK: 0 }, // who has a goal disallowed
    FOUL_GK: 0.25,                    // the share of disallowed goals given for a foul on the goalkeeper (the rest offside)
    CLEAR: 1 },                       // minutes kept clear either side of the record's own events (goals, cards, set pieces, changes)
  // ---- Stage D, D-b (John, 10 December 2026): the referee consulting his linesman, penalty appeals, contentious dismissals and
  // confrontations. Noted by a record-only pass of their own (dramaOf), after the offsides, from each match's own numbers: never the
  // game's random numbers. A consultation only ever comes before an official decision of the record (a penalty given, a red card,
  // a goal that stands, a goal disallowed) or before an appeal that the record never made a penalty; a confrontation only before an
  // official red card or second yellow. Nothing official is made, moved or changed. John's provisional starting figures, not quotas:
  // a consultation about one match in fifteen (all its kinds together), a confrontation in about half the matches with a dismissal.
  // on: false (or CFG.INCIDENTS.on false) gives the record exactly as at D-a.
  DRAMA: { on: true,
    APPEAL: 0.17,                                   // penalty appeals turned down, a side a match (both sides: about one match in three)
    APPEAL_BY: { FWD: 5, MID: 2, DEF: 0.5, GK: 0 }, // who goes down in the area
    APPEAL_DEF: { DEF: 4, MID: 1.2, FWD: 0.2, GK: 0 },   // who challenged him
    APPEAL_CONSULT: 0.06,                           // the share of appeals the referee asks his linesman about before turning down
    PEN_CONSULT: 0.10,                              // the share of penalties given (with no card for the foul) after asking his linesman
    RED_CONSULT: 0.15,                              // the share of red cards (not a set piece's) shown after the linesman saw it behind his back
    CONFRONT: 0.7, CONFRONT_SECOND: 0.45,           // of the other red cards (not a set piece's): a confrontation before a straight red, a second yellow
    SQUARE_BY: { DEF: { FWD: 4, MID: 1.5, DEF: 0.3, GK: 0 }, MID: { MID: 3, FWD: 1, DEF: 1, GK: 0 }, FWD: { DEF: 4, MID: 1, FWD: 0.2, GK: 0 }, GK: { FWD: 3, MID: 1, DEF: 0.2, GK: 0 } },   // who squares up to the man sent off (or was struck behind the referee's back), by where the man sent off plays: usually the man he was up against
    GOAL_CONSULT: 0.0025,                           // the share of goals (not from a penalty or a free kick) confirmed after the defenders protest
    DG_CONSULT: 0.10 },                             // the share of goals disallowed for offside given after the referee asks his linesman
  // ---- Stage S (milestone 4): planned and half-time substitutions, with fatigue and injuries during the match. John's plan of
  // 7 December 2026 (MATCHDAY-STAGE-S-PLAN.md, with his decisions of 17:22 in its section 0). OFF: every match is today's
  // playMatch, line for line (test-subs-off.js holds the whole-season fingerprints). ON, for a game whose state.subs says so
  // (from the season it names): the match is played minute by minute in parts (first half, second half, extra time), each from
  // numbers of its own, with two named substitutes and two changes in the whole match. At checkpoint S-a the switch stays off in
  // the game: the rules are built and tested; the screens, the week in two steps and the saved game come at S-c.
  SUBS: { on: false,
    BENCH: 2, CHANGES: 2,
    // Q13 (John, 11 December 2026, 17:00): a manager's named substitute who cannot sit on the bench (injured, suspended, picked in
    // the side, or no longer at the club) is replaced for that match by the assistant's choice; the manager's own choice is kept and
    // returns when he can. Measured against the approved rules-on baseline (MATCHDAY-STAGE-Q-A2.md) and adopted by John on
    // 11 December 2026, 22:21. Off gives the engine exactly as before (kept for the comparison and its tests).
    FILL_BENCH: true,
    // each mechanism on its own, for the measurements of S-b; all false is the neutral engine (minute by minute, nothing else)
    MECH: { fatigue: true, injuries: true, reds: true, subs: true, halftime: true },
    // match fatigue (section 0.2): builds from nothing at kick-off, by the minute; a man's worth is multiplied by 1 - EFFECT x
    // fatigue. Per minute by position, more under a high press (PRESS for each step of the pressing control), more for a man who
    // started below 90 fitness (FIT for each 30 points below). A midfielder at 90 under a balanced plan reaches 1 at 90 minutes.
    // EFFECT 0.15 (John, 8 December 2026, 13:44; 0.11 until then): a midfielder at 90 under a balanced plan is about 85% of himself at
    // full time. COND: how far the shown condition falls at fatigue 1.
    FATIGUE: { GK: 0.35/90, DEF: 0.85/90, MID: 1/90, FWD: 0.92/90, PRESS: 0.15, FIT: 0.3, EFFECT: 0.15, FLOOR: 0.6, COND: 30, EVERY: 5 },
    // injuries in the match: today's chance for a whole match (INJURY_BASE, doubled for a man who ends it under 70 fitness, by
    // the physio) spread over the minutes he plays. With the injuries mechanism on, a knock (KNOCK a match) raises his chance
    // KNOCK_MULT times for the rest of it, and fatigue raises it by FATIGUE at fatigue 1; SCALE keeps the injuries of a match
    // at today's level overall (measured, tools/subs-balance.js).
    INJ: { KNOCK: 0.02, KNOCK_MULT: 3, FATIGUE: 0.8, SCALE: 0.735 },
    ATTENTION_COND: 65,      // (S-c) the half-time setting "only when something needs attention": a man below this condition needs it
    RATING_MIN: 20,          // minutes for a rating (John, decision 5); every other statistic counts for any time on the pitch
    CS_MIN: 60,              // minutes, with nothing conceded while he was on, for an individual clean sheet (goalkeepers and defenders)
    CONDITIONAL_FROM: 46,    // a planned change with a condition and no minute is looked at from this minute
    // Computer managers (checkpoint S-b; John, 7 December 2026, 20:40, section 6). They decide with the same tools a human has (a
    // bench, up to two planned changes set before kick-off, and the half-time review), from the same information: the score, each
    // man's condition, knocks, injuries and bookings, positions and ability, the bench; never the match ratings, never anything
    // still to come. planned / halftimeSubs / halftimeTactics switch each kind of decision, for the measurements; passive: clubs
    // whose managers take no action at all beyond the engine's own injury and keeper cover (a measurement only; null in the game).
    AI: { on: true, planned: true, halftimeSubs: true, halftimeTactics: true, passive: null,
      TIRED: 66,              // a planned like-for-like change when a man's shown condition falls below this, from the hour
      MARGIN: 1.0,            // ...and only if the fresh substitute is worth at least this share of the tired man as he then is
      CHASE: [62, 74],        // a planned attacking change if losing, at a minute in this range (the more adventurous the manager, the earlier)
      PROTECT: [72, 82],      // a planned defensive change if winning, at a minute in this range (the more cautious, the earlier)
      KNOCK_KEEP: 0.85,       // at half-time a man carrying a knock is replaced if a substitute is worth this share of him in his position
      BOOKED_KEEP: 0.95,      // a booked defender or midfielder only if the substitute is nearly as good (and the side presses high, or the manager is cautious)
      TACTIC_MARGIN: 0.005,   // at half-time a change of plan or shape is made only if it is expected to be worth this many points more than playing on
      TIRED_HT: 68,           // at half-time a man is relieved for tiredness only if his condition is already below this (and the fresh man will be worth more)
    },
  },
};

// ---------- Static data ----------
const CLUB_DATA = [
  [1,'Arsenal','Arsenal'],[1,'Liverpool','Liverpool'],[1,'Crystal Palace','C Palace'],[1,'Leeds United','Leeds'],
  [1,'Manchester City','Man City'],[1,'Manchester United','Man Utd'],[1,'Wimbledon','Wimbledon'],[1,'Nottingham Forest','Nottm Forest'],
  [1,'Everton','Everton'],[1,'Tottenham Hotspur','Tottenham'],[1,'Chelsea','Chelsea'],[1,'Queens Park Rangers','QPR'],
  [1,'Sheffield United','Sheff Utd'],[1,'Southampton','Southampton'],[1,'Norwich City','Norwich'],[1,'Coventry City','Coventry'],
  [2,'Oldham Athletic','Oldham'],[2,'West Ham United','West Ham'],[2,'Sheffield Wednesday','Sheff Wed'],[2,'Notts County','Notts County'],
  [2,'Millwall','Millwall'],[2,'Brighton & Hove Albion','Brighton'],[2,'Middlesbrough','Middlesbro'],[2,'Barnsley','Barnsley'],
  [2,'Bristol City','Bristol City'],[2,'Oxford United','Oxford'],[2,'Newcastle United','Newcastle'],[2,'Wolverhampton Wanderers','Wolves'],
  [2,'Bristol Rovers','Bristol Rov'],[2,'Ipswich Town','Ipswich'],[2,'Port Vale','Port Vale'],[2,'Charlton Athletic','Charlton'],
  [3,'Cambridge United','Cambridge'],[3,'Southend United','Southend'],[3,'Grimsby Town','Grimsby'],[3,'Bolton Wanderers','Bolton'],
  [3,'Tranmere Rovers','Tranmere'],[3,'Brentford','Brentford'],[3,'Bury','Bury'],[3,'Bradford City','Bradford'],
  [3,'Bournemouth','Bournemouth'],[3,'Wigan Athletic','Wigan'],[3,'Huddersfield Town','Huddersfield'],[3,'Birmingham City','Birmingham'],
  [3,'Leyton Orient','L Orient'],[3,'Stoke City','Stoke'],[3,'Reading','Reading'],[3,'Exeter City','Exeter'],
  [4,'Darlington','Darlington'],[4,'Stockport County','Stockport'],[4,'Hartlepool United','Hartlepool'],[4,'Peterborough United','Peterboro'],
  [4,'Blackpool','Blackpool'],[4,'Burnley','Burnley'],[4,'Torquay United','Torquay'],[4,'Scunthorpe United','Scunthorpe'],
  [4,'Scarborough','Scarborough'],[4,'Northampton Town','Northampton'],[4,'Doncaster Rovers','Doncaster'],[4,'Rochdale','Rochdale'],
  [4,'Cardiff City','Cardiff'],[4,'Lincoln City','Lincoln'],[4,'Gillingham','Gillingham'],[4,'Walsall','Walsall'],
];
const SPONSORS_LOCAL = ['Dawson Double Glazing','Kendrick Kitchens','Pemberton Paints','Speakman Scaffolding','Trident Tyres','Goldstar Bingo','Rialto Video','Sherwood Coaches','Whitworth Windows','Lomax Removals','Yates Insurance','Oakes Plant Hire','Fenwick Motors','Regal Carpets','Bramble Bakeries','Ace Taxis','Marsden Meats','Hollis Haulage'];
const SPONSORS_NATIONAL = ['Meridian Electrical','Halcyon Holidays','Crown Assurance','Northgate Motors','Pennine Petroleum','Apex Lager','Britannia Building Society','Sovereign Cigarettes','Vantage Computers','Imperial Tobacco Co.','Tudor Crisps','Kingfisher Beer'];
// ---------- European clubs (appended into the engine) ----------
const EURO_POOL = [
  ['AC Milan','Milan',86,'it'],['Juventus','Juventus',82,'it'],['Internazionale','Inter',80,'it'],['Napoli','Napoli',78,'it'],['Sampdoria','Sampdoria',78,'it'],['Roma','Roma',76,'it'],['Torino','Torino',74,'it'],['Parma','Parma',73,'it'],['Lazio','Lazio',72,'it'],['Fiorentina','Fiorentina',72,'it'],
  ['Real Madrid','Real Madrid',84,'es'],['Barcelona','Barcelona',84,'es'],['Atlético Madrid','Atlético',76,'es'],['Valencia','Valencia',72,'es'],['Athletic Bilbao','Bilbao',70,'es'],['Sevilla','Sevilla',68,'es'],
  ['Bayern Munich','Bayern',82,'de'],['Werder Bremen','Bremen',76,'de'],['Borussia Dortmund','Dortmund',76,'de'],['Eintracht Frankfurt','Frankfurt',74,'de'],['Kaiserslautern','K\'lautern',72,'de'],['VfB Stuttgart','Stuttgart',72,'de'],['Bayer Leverkusen','Leverkusen',70,'de'],
  ['PSV Eindhoven','PSV',78,'nl'],['Ajax','Ajax',78,'nl'],['Feyenoord','Feyenoord',74,'nl'],
  ['Marseille','Marseille',80,'fr'],['Monaco','Monaco',74,'fr'],['Paris Saint-Germain','PSG',72,'fr'],['Auxerre','Auxerre',70,'fr'],['Bordeaux','Bordeaux',70,'fr'],
  ['Benfica','Benfica',77,'pt'],['Porto','Porto',77,'pt'],['Sporting Lisbon','Sporting',72,'pt'],
  ['Anderlecht','Anderlecht',73,'nl'],['Club Brugge','Brugge',70,'nl'],['KV Mechelen','Mechelen',68,'nl'],
  ['Rangers','Rangers',72,'gb'],['Celtic','Celtic',70,'gb'],
  ['Red Star Belgrade','Red Star',76,'ea'],['Dynamo Kiev','Dyn Kiev',74,'ea'],['Spartak Moscow','Spartak',74,'ea'],['Steaua Bucharest','Steaua',72,'ea'],['Sparta Prague','Sparta',68,'ea'],['Dinamo Zagreb','Din Zagreb',68,'ea'],['Hajduk Split','Hajduk',66,'ea'],['Dinamo Bucharest','Din Buch',66,'ea'],['Legia Warsaw','Legia',64,'ea'],['Ferencváros','Ferencváros',64,'ea'],
  ['IFK Gothenburg','Gothenburg',70,'no'],['Brøndby','Brøndby',68,'no'],['Malmö FF','Malmö',64,'no'],['Grasshoppers','Grasshoppers',64,'de'],['Austria Vienna','A Vienna',64,'de'],['Rosenborg','Rosenborg',62,'no'],
  ['Galatasaray','Galatasaray',68,'tr'],['Panathinaikos','Panathinaikos',68,'gr'],['Fenerbahçe','Fenerbahçe',66,'tr'],['Olympiacos','Olympiacos',66,'gr'],['Beşiktaş','Beşiktaş',64,'tr'],
  ['Levski Sofia','Levski',60,'ea'],['APOEL Nicosia','APOEL',52,'gr'],['Linfield','Linfield',42,'gb'],['Valletta','Valletta',40,'it'],
];
const EURO_NAMES = {
  it: [['Paolo','Marco','Giuseppe','Roberto','Franco','Gianluca','Alessandro','Stefano','Luca','Antonio','Fabio','Claudio','Massimo','Andrea','Riccardo','Daniele','Giovanni','Sandro'],['Rossi','Bianchi','Ferrari','Esposito','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti','De Luca','Costa','Giordano','Mancini','Rizzo','Lombardi','Moretti','Barbieri','Fontana','Caruso','Ferrara','Serra']],
  es: [['José','Antonio','Manuel','Francisco','Juan','Javier','Miguel','Rafael','Carlos','Fernando','Luis','Alberto','Sergio','Julio','Andoni','Txiki','Quique','Paco'],['García','Fernández','González','Rodríguez','López','Martínez','Sánchez','Pérez','Gómez','Martín','Jiménez','Ruiz','Hernández','Díaz','Moreno','Álvarez','Romero','Alonso','Gutiérrez','Navarro','Torres','Vázquez','Serrano','Blanco']],
  de: [['Thomas','Michael','Andreas','Stefan','Jürgen','Klaus','Uwe','Lothar','Karl-Heinz','Olaf','Matthias','Jörg','Frank','Dieter','Rudi','Stefan','Bernd','Christian'],['Müller','Schmidt','Schneider','Fischer','Weber','Meyer','Wagner','Becker','Schulz','Hoffmann','Koch','Richter','Klein','Wolf','Neumann','Schwarz','Braun','Zimmermann','Krüger','Hartmann','Lange','Werner','Krause','Lehmann']],
  nl: [['Jan','Dennis','Ruud','Frank','Ronald','Marco','Wim','Erwin','Bryan','Peter','Aron','Hans','Johnny','Edwin','Pieter','Stan','Marc','Danny'],['de Jong','Jansen','de Vries','van den Berg','van Dijk','Bakker','Visser','Smit','Meijer','de Boer','Mulder','de Groot','Bos','Vos','Peters','Hendriks','van Leeuwen','Dekker','Brouwer','Koster','Willems','Claes','Maes','Wouters']],
  fr: [['Jean','Pierre','Michel','Philippe','Alain','Laurent','Eric','Didier','Christophe','Franck','Bernard','Patrick','Basile','Jocelyn','Fabien','Manuel','Vincent','Bruno'],['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand','Leroy','Moreau','Simon','Laurent','Lefebvre','Michel','Garcia','David','Bertrand','Roux','Vincent','Fournier','Morel','Girard','Andre','Mercier']],
  pt: [['João','Rui','Paulo','Fernando','Carlos','Nuno','Vítor','Jorge','António','Luís','Pedro','Sérgio','Manuel','José','Ricardo','Domingos','Hélder','Abel'],['Silva','Santos','Ferreira','Pereira','Oliveira','Costa','Rodrigues','Martins','Sousa','Fernandes','Gonçalves','Gomes','Lopes','Marques','Alves','Almeida','Ribeiro','Pinto','Carvalho','Teixeira','Moreira','Correia','Mendes','Nunes']],
  ea: [['Dragan','Zoran','Dejan','Darko','Goran','Ivan','Milan','Robert','Pavel','Petr','Tomáš','Andrzej','Jerzy','Marek','Gheorghe','Marius','Florin','Oleg','Sergei','Igor','Andrei','Viktor','Tibor','László'],['Petrović','Jovanović','Marković','Popović','Novák','Svoboda','Dvořák','Kowalski','Nowak','Wójcik','Popescu','Ionescu','Dumitrescu','Ivanov','Petrov','Kuznetsov','Bondarenko','Kovalenko','Horváth','Nagy','Kiss','Stojković','Đukić','Vasilev']],
  no: [['Lars','Anders','Mikael','Henrik','Peter','Kim','Brian','Morten','Jesper','Kenneth','Tomas','Jan','Ole','Thor','Michael','Klas','Stefan','Bo'],['Andersson','Johansson','Karlsson','Nilsson','Eriksson','Larsen','Hansen','Jensen','Nielsen','Pedersen','Olsen','Kristiansen','Berg','Lund','Halvorsen','Dahl','Lindqvist','Bergström','Sørensen','Madsen']],
  tr: [['Mehmet','Ahmet','Mustafa','Hakan','Rıza','Tanju','Oğuz','Bülent','Erdal','Ünal','Feyyaz','Metin','Uğur','Gökhan'],['Yılmaz','Kaya','Demir','Şahin','Çelik','Yıldız','Aydın','Öztürk','Arslan','Doğan','Kılıç','Aslan','Çetin','Kara']],
  gr: [['Giorgos','Dimitris','Nikos','Kostas','Vasilis','Yannis','Stelios','Christos','Andreas','Michalis','Panagiotis','Spyros'],['Papadopoulos','Nikolaidis','Georgiou','Antoniou','Ioannou','Konstantinou','Dimitriou','Christodoulou','Pavlou','Vlachos','Alexandrou','Makris']],
};

const EURO_CLUBS = EURO_POOL.map(x=>x[0]);

const FIRST = ['Dave','Steve','Gary','Paul','Mark','Kevin','Ian','Neil','Andy','Tony','John','Lee','Darren','Wayne','Dean','Craig','Stuart','Alan','Peter','Phil','Colin','Nigel','Trevor','Keith','Barry','Terry','Graham','Martin','Chris','Simon','Nicky','Micky','Danny','Jason','Carl','Jimmy','Robbie','Gordon','Kenny','Roy','Brian','Dennis','Frank','Tommy','Billy','Ray','Les','Vince','Gerry','Clive','Glenn','Dale','Adrian','Scott','Matt','Ashley','Gareth','Owen','Rhys','Alun','Duncan','Iain','Fraser','Brendan','Declan','Liam','Niall','Eamonn','Warren','Russell','Malcolm','Derek','Geoff','Bobby','Ronnie','Mel','Kerry','Trevor','Perry','Jon','Justin','Shaun','Carlton','Ian','Dave','Steve','Paul','Mark'];
const LAST = ['Smith','Jones','Williams','Taylor','Brown','Davies','Evans','Wilson','Thomas','Roberts','Johnson','Lewis','Walker','Robinson','Wood','Thompson','White','Watson','Jackson','Wright','Green','Harris','Cooper','King','Martin','Clarke','James','Morgan','Hughes','Edwards','Hill','Moore','Harrison','Scott','Young','Morris','Hall','Ward','Turner','Carter','Phillips','Mitchell','Adams','Campbell','Anderson','Allen','Cook','Bailey','Parker','Miller','Murphy','Price','Bell','Baker','Griffiths','Kelly','Simpson','Marshall','Collins','Bennett','Cox','Richardson','Fox','Gray','Chapman','Hunt','Robertson','Shaw','Reynolds','Lloyd','Ellis','Holmes','Mason','Palmer','Barker','Webb','Stevens','Butler','Gibson','Rogers','Knight','Hudson','Pearson','Fletcher','Dixon','Reid','Ferguson','McDonald','McAllister','McCarthy','Sutton','Sharp','Barton','Whelan','Sinclair','Dawson','Nixon','Rudd','Burrows','Fenwick','Hodges','Pemberton','Blackmore','Kendrick','Musgrove','Tanner','Speakman','Heywood','Marsden','Quinn','Molloy','Dwyer','Hanlon','Fairclough','Ashcroft','Thornton','Bradshaw','Duffy','Nolan','Kavanagh','Pritchard','Haynes','Goddard','Wallace','Lowe','Sheridan','Cartwright','Elliott','Foster','Hollis','Kerr','Lomax','Oakes','Slater','Tierney','Vaughan','Whitworth','Yates'];

const POSITIONS = ['GK','DEF','MID','FWD'];
const SQUAD_TEMPLATE = ['GK','GK','DEF','DEF','DEF','DEF','DEF','MID','MID','MID','MID','MID','FWD','FWD','FWD','FWD'];
const FORMATIONS = {
  '4-4-2': {d:4,m:4,f:2}, '4-3-3': {d:4,m:3,f:3}, '5-3-2': {d:5,m:3,f:2},
  '3-5-2': {d:3,m:5,f:2}, '5-4-1': {d:5,m:4,f:1}, '4-5-1': {d:4,m:5,f:1},
};

// ---------- Player helpers ----------
let nextPlayerId = 1;
function wageFor(skill){ return Math.max(60, Math.round(CFG.WAGE_A*Math.pow(skill, CFG.WAGE_P)/5)*5); }
function ageFactor(age){
  if (age<=20) return 1.15; if (age<=23) return 1.1; if (age<=28) return 1.0;
  if (age===29) return 0.9; if (age===30) return 0.8; if (age===31) return 0.65;
  if (age===32) return 0.5; if (age===33) return 0.4; return 0.3;
}
function valueFor(p){ return round500(wageFor(p.skill)*CFG.VALUE_MULT*ageFactor(p.age)); }
function randomAge(){ const a = Math.round(rNorm(25.5, 4)); return clamp(a, 17, 34); }
function makePlayer(state, pos, skill, age, clubId){
  const grp = (state.clubs[clubId]||{}).group; const pool = grp && EURO_NAMES[grp];
  const name = pool? pick(pool[0])+' '+pick(pool[1]) : pick(FIRST)+' '+pick(LAST);
  const p = { id: nextPlayerId++, name, pos, skill: clamp(Math.round(skill),10,99),
    age, fitness: 100, injury: 0, club: clubId, goals: 0, apps: 0, listed: null,
    years: rInt(CFG.CONTRACT_YEARS[0], CFG.CONTRACT_YEARS[1]), morale: clamp(Math.round(rNorm(CFG.MORALE_START, 8)), 20, 95), yellows: 0, reds: 0, ban: 0 };
  p.pot = clamp(p.skill + (age<=21? rInt(6,26) : age<=24? rInt(3,15) : age<=27? rInt(0,7) : 0), p.skill, 99);
  state.players[p.id] = p;
  return p;
}
function refreshValues(p){ p.wage = wageFor(p.skill); p.value = valueFor(p); }   // market wage: used when a player is created or signs a new deal
function revalue(p){ p.value = valueFor(p); }                                      // value only: wages are fixed by contract
function moraleFactor(p){ return p.morale===undefined? 1 : 0.92 + 0.13*p.morale/100; }
function available(p){ return p.injury===0 && !(p.ban>0); }
function moraleWord(m){ return m>=80?'buzzing':m>=65?'happy':m>=50?'settled':m>=35?'unhappy':m>=20?'fed up':'wants out'; }
function posPenalty(natural, slot){
  if (natural===slot) return 1;
  if (natural==='GK') return 0.5;
  if (slot==='GK') return 0.45;
  if ((natural==='DEF'&&slot==='MID')||(natural==='MID'&&slot==='DEF')) return 0.85;
  if ((natural==='MID'&&slot==='FWD')||(natural==='FWD'&&slot==='MID')) return 0.85;
  return 0.7;
}
// what a man is worth in a position, as a share of his skill: his own position 1, a learned one RETRAIN.AS (by how far it is from his own), any other the old penalty.
// A learned position never makes him worth less than the old penalty would, and a man with nothing learned gets the old answer exactly. Goalkeepers are
// apart whatever is written on them: a goalkeeper is worth outfield what he always was, and nobody is worth more in goal.
function slotWorth(p, slot){ const pen = posPenalty(p.pos, slot); if (!(CFG.RETRAIN.on && p.pos2 && p.pos2===slot && p.pos!=='GK' && slot!=='GK')) return pen; const as = CFG.RETRAIN.AS[pen===0.85? 'near' : 'far']; return pen<as? as : pen; }
function effSkill(p, slot){ return p.skill*(0.8+0.2*p.fitness/100)*slotWorth(p, slot)*moraleFactor(p); }

// ---------- Club helpers ----------
function prestigeFor(div, idx){ return (4-div)*16 + (15-idx); }
function capacityFor(div, idx){ const [hi,lo] = CFG.CAPACITY[div]; return Math.round((hi - (hi-lo)*idx/15)/100)*100; }
function squadOf(state, club){ return club.players.map(id=>state.players[id]); }
function divClubs(state, div){ return state.clubs.filter(c=>c.div===div); }
function expectedPos(state, club){
  const peers = divClubs(state, club.div).slice().sort((a,b)=>b.prestige-a.prestige);
  return peers.indexOf(club)+1;
}

// ---------- Squad selection ----------
function autoSelect(state, club, formationName, everyone){   // everyone: count the injured and the suspended as fit and free (for a scout's "who is missing"; no match is ever picked that way)
  const fm = FORMATIONS[formationName||club.formation||'4-4-2'];
  const avail = squadOf(state, club).filter(p=>everyone || available(p));
  const used = new Set(); const xi = [];
  const need = [['GK',1],['DEF',fm.d],['MID',fm.m],['FWD',fm.f]];
  // pass 1: natural positions
  for (const [slot,n] of need){
    const cands = avail.filter(p=>p.pos===slot && !used.has(p.id)).sort((a,b)=>effSkill(b,slot)-effSkill(a,slot));
    for (let i=0;i<n && i<cands.length;i++){ used.add(cands[i].id); xi.push({p:cands[i], slot}); }
  }
  // pass 2: fill shortages out of position
  for (const [slot,n] of need){
    let have = xi.filter(x=>x.slot===slot).length;
    if (have<n){
      const cands = avail.filter(p=>!used.has(p.id)).sort((a,b)=>effSkill(b,slot)-effSkill(a,slot));
      for (const c of cands){ if (have>=n) break; used.add(c.id); xi.push({p:c, slot}); have++; }
    }
  }
  return xi; // may be <11 if squad is decimated
}

function teamStrength(xi){
  const grp = s => xi.filter(x=>x.slot===s).map(x=>effSkill(x.p, s)*(x.mf||1));   // (x.mf: a man's match fatigue, Stage S; never set with the rules off)
  const mean = a => a.length? a.reduce((s,v)=>s+v,0)/a.length : 15;
  // the worth of a unit by its size. Up to 1.7.1 a power of the size, under which 3-5-2 beat every other formation with equal
  // players and a lone forward lost a third of the attack. From Milestone 1, a complete eleven in one of the six formations is
  // valued by a table, set so that with equal players no formation has an edge over another. A side short of a man, or in any
  // other shape, is valued by the old power exactly as before (so a 4-4-2 side is worth what it always was, eleven men or ten).
  const T = CFG.TACTICS, G = grp('GK'), D = grp('DEF'), Mi = grp('MID'), F = grp('FWD');
  const shaped = T.on && xi.length===11 && G.length===1 && T.UNIT.DEF[D.length]!==undefined && T.UNIT.MID[Mi.length]!==undefined && T.UNIT.FWD[F.length]!==undefined;
  const unit = (arr, ref, tab) => mean(arr)*(shaped? tab[arr.length] : Math.pow(Math.max(arr.length,0.5)/ref, CFG.UNIT_POW));
  const gk = mean(G);
  const def = unit(D,4,T.UNIT.DEF), mid = unit(Mi,4,T.UNIT.MID), att = unit(F,2,T.UNIT.FWD);
  return { gk, def, mid, att, defEff: 0.7*def+0.3*gk, nMid: shaped? Mi.length : 0 };   // nMid: midfielders in a complete eleven (for the computer managers' passing)
}

// ---------- Match ----------
function demandTarget(state, club){
  if (club.div===0) return club.support || Math.round(club.capacity*0.7);
  const exp = expectedPos(state, club);
  return Math.round(CFG.DEMAND[club.div]*(0.7 + 0.6*(16-exp)/15));
}
function supportOf(state, club){
  if (club.support===undefined) club.support = Math.round((club.capacity*CFG.FILL[club.div] + demandTarget(state, club))/2);
  return club.support;
}
function attendanceFor(state, home, away, leaguePos, mult=1){
  const posF = 1 + 0.3*((8.5-leaguePos)/16);
  const oppF = 1 + 0.3*((away.prestige - home.prestige)/32);
  const att = supportOf(state, home)*priceFactor(home)*posF*oppF*(0.85+0.3*rand())*mult;
  const cap = home.safety<CFG.SAFETY_RESTRICT_BELOW? Math.round(home.capacity*0.6) : home.capacity;
  const hm = managerOf(state, home.id); const sold = (hm && hm.seasonTicket)? hm.seasonTicket.sold : 0;
  return clamp(Math.max(sold, Math.round(att/50)*50), 500, cap);
}

// ---------- Tactics ----------
// A plan: m mentality (-1 defensive, +1 attacking), p passing (-1 short, +1 direct), r pressing (-1 low, +1 high),
// s shooting (-1 work it in, +1 on sight). A human manager's plan is kept on his club (club.tactics; absent means
// all-Balanced, which is what every save from before Milestone 1 has). A computer manager's is worked out, never stored.
const PLAN_KEYS = ['m','p','r','s'];
const BALANCED = Object.freeze({m:0, p:0, r:0, s:0});
function cleanPlan(t){ if (!t) return BALANCED; const o = {}; for (const k of PLAN_KEYS) o[k] = t[k]===1||t[k]===-1? t[k] : 0; return o; }
function planOf(club){ return cleanPlan(club && club.tactics); }
function setTactics(state, key, value){ const c = state.clubs[state.userClub]; if (!c || !PLAN_KEYS.includes(key)) return; const t = Object.assign({}, cleanPlan(c.tactics)); t[key] = value===1||value===-1? value : 0; if (PLAN_KEYS.some(k=>t[k])) c.tactics = { m:t.m, p:t.p, r:t.r, s:t.s }; else delete c.tactics; }   // all four in the middle: no entry, as in a save that never had one
// a computer club's own way of playing: its passing, pressing and shooting, fixed by its id for the life of a game
// (half the clubs in the middle on each, a quarter either side). Arithmetic on the id: no random number.
function clubStyle(club){
  let h = Math.imul((club.id+1)|0, 0x9E3779B1); h ^= h>>>15; h = Math.imul(h, 0x85EBCA77); h ^= h>>>13; h >>>= 0;
  const pick = n => [-1,0,0,1][n&3];
  return { p: pick(h), r: pick(h>>>2), s: pick(h>>>4) };
}
// What a club is known for: one thing from its style, and only one, so that knowing a club's reputation is not knowing its plan.
// Its mentality for a fixture and how it answers a formation are never part of it (scouting, a later milestone, is for those).
// Returns {k:'p'|'r'|'s', v:-1|1}, or null for a club with no marked style, a club with a human manager, or with the rules off.
// Fixed by the club's id like the style itself: the same club is known for the same thing in every game. No random number.
function styleHint(state, club){
  if (!CFG.TACTICS.on || !CFG.TACTICS.computer || !club || isHuman(state, club.id)) return null;
  const st = clubStyle(club); const marked = ['p','r','s'].filter(k=>st[k]!==0); if (!marked.length) return null;
  let h = Math.imul((club.id+7)|0, 0xC2B2AE35); h ^= h>>>16; h >>>= 0;
  const k = marked[h%marked.length]; return { k, v: st[k] };
}
// all four settings back to the middle for the current manager's club (the entry is removed: a club with none plays all-Balanced)
function resetTactics(state){ const c = state.clubs[state.userClub]; if (c) delete c.tactics; }
// one number for an eleven, weighted as the match formula weighs midfield, attack and defence (two equal sides: 1 to 1)
function sidePower(s){ return Math.pow(s.mid,0.4)*Math.pow(s.att,0.3)*Math.pow(s.defEff,0.3); }
function planFor(state, club, sOwn, sOpp, where){
  const T = CFG.TACTICS; if (!T.on) return BALANCED;
  if (isHuman(state, club.id)) return planOf(club);
  if (!T.computer) return BALANCED;
  const st = clubStyle(club); const ratio = sidePower(sOwn)/sidePower(sOpp);
  const m = where==='home'? (ratio>=T.AI_ATTACK? 1 : 0) : where==='away'? (ratio<=T.AI_DEFEND? -1 : 0) : (ratio>=1+T.AI_NEUTRAL? 1 : ratio<=1-T.AI_NEUTRAL? -1 : 0);
  // Passing follows the fixture when the two sides line up with different numbers in midfield: keep the ball with more
  // midfielders than they have, go long over the top with fewer. Otherwise the club's own style. (Every computer club lines up
  // 4-4-2, so this only ever answers a human manager's formation; without it one formation and passing beat them all, all season.)
  const p = !T.AI_COUNT || !sOwn.nMid || !sOpp.nMid || sOwn.nMid===sOpp.nMid? st.p : sOwn.nMid>sOpp.nMid? -1 : 1;
  return { m, p, r: st.r, s: st.s };
}
// ---------- Opposition scouting (milestone 3, stage 3). INFORMATION ONLY. ----------
// What the scout the club already employs can tell its manager about another club, as a rule the next opponent. It is read from
// the game as it stands at the moment it is asked for. Nothing is stored and nothing is written; no random number is drawn; and
// nothing in the game reads a report to decide anything, so with it or without it every match is the same match. What it can
// change is what the manager chooses, which is the point of it; tools/scouting-balance.js measures what that is worth.
// The rules are John's (28 and 29 November 2026):
//   * It uses the scout on the staff. There is nothing to do each week: his grade decides what is in the report.
//   * A report is never wrong. A better scout says more, not something more accurate.
//   * It never tells of a human manager's plan or eleven: of a club with a human manager it gives only what is public.
//   * It describes the opposition. It never says which plan to choose.
// By grade, each including those before (CFG.SCOUTING.GRADE; John's "Option B" of 30 November 2026):
//   0 Useless    what anyone can see: the one thing they are known for (styleHint, as since 1.8.0), their line in the table,
//                their result last week, their top scorer
//   1 Average    their last five results this season (see noteForm); who is missing from their best eleven, injured or
//                suspended; and their side as a whole beside the eleven you have picked: stronger, level or weaker
//   2 Good       each of their lines beside the same line of yours; their whole style: passing, pressing and shooting; and, when
//                you are to meet, the passing they will use against the eleven you have picked (their own, unless your midfield
//                has more men than theirs or fewer: then they answer it, by the rule that How to play has given since 1.8.0, and
//                a report of their own passing alone would mislead)
//   3 Excellent  their mentality against you this week, as you are picked now; and their players in form
// A EUROPEAN TIE is played after the week's league or cup match, which tires both sides and can cost either a man. So what a club
// "will do" in it cannot be known beforehand, and a report on a European opponent (opts.fixture.type 'euro') says what is true now
// (everything above, with the comparisons made against the manager's European eleven) and leaves out the two forecasts: the passing
// they will use and their mentality. out.later is true to say so.
// Returns null with scouting off, for no club, or for the manager's own club.
function scoutGrade(state){ const u = state.clubs[state.userClub]; return u && u.staff? clamp(u.staff.scout|0, 0, 3) : 0; }
function scoutReport(state, clubId, opts={}){
  const S = CFG.SCOUTING, u = state.clubs[state.userClub]; if (!S || !S.on || !u) return null;
  const fx = opts.fixture!==undefined? opts.fixture : scoutFixture(state);
  const c = clubId!==undefined && clubId!==null? state.clubs[clubId] : (fx && fx.opp); if (!c || c.id===u.id) return null;
  const grade = opts.grade!==undefined? clamp(opts.grade|0, 0, 3) : scoutGrade(state), human = isHuman(state, c.id), G = S.GRADE;
  const meet = fx && fx.opp && fx.opp.id===c.id? { type: fx.type, where: fx.neutral? 'neutral' : fx.home? 'home' : 'away' } : null;   // where YOU play: at home, away, or on neutral ground
  const euro = !!(meet && meet.type==='euro'), ownXI = () => opts.xi || scoutOwnXI(state, u, euro);
  const out = { club: c.id, grade, human, meet }; if (euro) out.later = true;
  // ---- public ----
  out.known = styleHint(state, c);                                              // null for a human manager's club, by styleHint's own rule
  if (c.div>=1 && c.st){ const t = tableFor(state, c.div); out.table = { div: c.div, pos: t.findIndex(x=>x.id===c.id)+1, of: t.length, p: c.st.p, w: c.st.w, d: c.st.d, l: c.st.l, gf: c.st.gf, ga: c.st.ga, pts: c.st.pts }; }
  const lw = (state.lastSlim||[]).find(m=>m.h===c.id || m.a===c.id);
  if (lw){ out.last = { opp: lw.h===c.id? lw.a : lw.h, home: lw.h===c.id, gf: lw.h===c.id? lw.gH : lw.gA, ga: lw.h===c.id? lw.gA : lw.gH, extra: lw.extra||null, comp: lw.euro? 'E' : lw.cupKey==='lc'? 'C' : lw.cupKey==='fa'? 'F' : 'L' };
    if ((lw.euro && lw.euro.final) || (lw.cupKey && lw.cup===5)) out.last.neutral = true; }                         // a final: on neutral ground, so "home" there is only whose name came first
  const squad = squadOf(state, c); const ts = squad.filter(p=>p.goals>0).sort((a,b)=>b.goals-a.goals || a.apps-b.apps || a.id-b.id)[0]; if (ts) out.scorer = { id: ts.id, goals: ts.goals };
  // ---- Average: their last five results, who is missing, and their side beside yours. Good: line by line ----
  if (grade>=G.results) out.results = clubForm(state, c.id);
  if (grade>=G.missing){
    // "their best eleven" is the eleven the club would field with everyone fit and free to play; of a human manager's club it is
    // the best of his squad by the same rule, which anyone could work out from the squad list, and not the eleven he has picked
    const full = autoSelect(state, c, undefined, true);
    out.missing = full.filter(x=>!available(x.p)).map(x=>({ id: x.p.id, why: x.p.injury>0? 'injured' : 'suspended', weeks: x.p.injury>0? x.p.injury : x.p.ban }));
  }
  if (grade>=Math.min(G.whole, G.lines) && !human){
    const theirs = teamStrength(autoSelect(state, c)), mine = teamStrength(ownXI());
    const cmp = (a, b, by) => a>=b*(1+by)? 1 : a<=b*(1-by)? -1 : 0;
    if (grade>=G.whole) out.whole = cmp(sidePower(theirs), sidePower(mine), S.WHOLE);                                  // the side as a whole beside yours: 1 stronger, 0 level, -1 weaker
    if (grade>=G.lines) out.lines = { def: cmp(theirs.defEff, mine.defEff, S.LINE), mid: cmp(theirs.mid, mine.mid, S.LINE), att: cmp(theirs.att, mine.att, S.LINE) };
  }
  // ---- Good: their style; Excellent: their mentality this week. Both of a computer club only, and the second only for a match ----
  if (grade>=G.style && !human && CFG.TACTICS.on && CFG.TACTICS.computer){
    out.style = clubStyle(c);
    if (meet && !euro){
      const sO = teamStrength(autoSelect(state, c)), sM = teamStrength(ownXI());
      const t = planFor(state, c, sO, sM, meet.where==='neutral'? 'neutral' : meet.where==='home'? 'away' : 'home');   // they are away when you are at home
      out.passing = { v: t.p, answer: !!(CFG.TACTICS.AI_COUNT && sO.nMid && sM.nMid && sO.nMid!==sM.nMid) };          // answer: it is your midfield they are answering, not their own way
      if (grade>=G.plan) out.mentality = t.m;
    }
  }
  if (grade>=G.form && CFG.RECORDS.on){
    out.form = squad.map(p=>{ const r = playerRecord(state, p), f = r && r.now? r.now.form : []; return f.length>=S.FORM_MIN? { id: p.id, n: f.length, avg: Math.round(10*f.reduce((a,b)=>a+b,0)/f.length)/10 } : null; })
      .filter(Boolean).sort((a,b)=>b.avg-a.avg || b.n-a.n || a.id-b.id).slice(0, S.FORM_N);
  }
  return out;
}
// the manager's next league or cup match, as nextFixture gives it
function scoutFixture(state){
  const wk = state.schedule && state.schedule[state.week-1]; if (!wk) return null;
  const f = nextFixture(state); return f && f.opp? f : null;
}
// his European tie of this week, if he has one, in the shape scoutReport takes as opts.fixture: the first leg is at home for the club
// drawn first, the second leg the other way round, and a final is on neutral ground (playEuroWeek)
function scoutEuroFixture(state){
  const u = state.clubs[state.userClub], es = euroSlot(state.week); if (!u || !es || !u.euro || u.euro.out) return null;
  const t = euroTieFor(state, u.id); if (!t || !t.opp) return null;
  if (es.final) return t.final? { type: 'euro', opp: t.opp, home: false, neutral: true, comp: t.comp, final: true } : null;
  if (t.final || t.round!==es.slot) return null;
  return { type: 'euro', opp: t.opp, home: es.leg===1? t.homeFirst : !t.homeFirst, neutral: false, comp: t.comp, round: t.round, leg: es.leg };
}
// the eleven the manager has picked, as the match would build it (his own selection and formation, or his European ones); never
// anyone else's
function scoutOwnXI(state, u, euro){ return euro? buildXI(state, u, state.euroSel||[], u.euroFormation||u.formation) : buildXI(state, u, state.userSel||[], u.formation); }
// ---- A club's latest results, for a scout's report (stage 4). A RECORD ONLY. ----
// state.form = { s: season, c: { club: 'WLDCLL...' } }: for each club the results of its last CFG.SCOUTING.KEEP matches of the season in
// hand, oldest first, two letters a match: the result (W, D or L by that match's own score after any extra time; a match level at the
// end and settled on penalties is a draw, as the record books have it) and the competition (L league, C League Cup, F FA Cup, E Europe). Written once for each match as
// the week is settled, from the result itself; it begins again each season; no random number is drawn and nothing in the game reads
// it but a scout's report. A game saved before this was kept has none, and none is invented: its record begins with the next match.
function noteForm(state, results){
  let F = state.form; if (!F || F.s!==state.season) F = state.form = { s: state.season, c: {} };
  for (const m of results){ const comp = m.euro? 'E' : m.cupKey==='lc'? 'C' : m.cupKey==='fa'? 'F' : 'L';
    for (const [c, gf, ga] of [[m.home, m.gH, m.gA], [m.away, m.gA, m.gH]]) F.c[c.id] = ((F.c[c.id]||'') + (gf>ga? 'W' : gf<ga? 'L' : 'D') + comp).slice(-2*CFG.SCOUTING.KEEP);
  }
}
function clubForm(state, clubId){
  const F = state.form, s = CFG.SCOUTING.on && F && F.s===state.season? F.c[clubId]||'' : ''; const out = [];
  for (let i = 0; i+1 < s.length; i += 2) out.push({ r: s[i], c: s[i+1] });
  return out;
}
// Everything a match is drawn from, with no random number used: the two elevens' strengths, the two plans, the home side's
// share of the ball, and for each side the goals its play is worth before luck (mu) and how wide its luck is (sd).
// playMatch draws from this; the balance bench (tools/tactics-balance.js) reads the same numbers.
function matchModel(state, home, away, xiH, xiA, opts={}){
  const T = CFG.TACTICS, sH = teamStrength(xiH), sA = teamStrength(xiA);
  // the plans: each club's own, unless the caller gives them (the balance bench and the tests do, to set two sides against each other)
  const tH = T.on && opts.tH? cleanPlan(opts.tH) : planFor(state, home, sH, sA, opts.neutral? 'neutral' : 'home');
  const tA = T.on && opts.tA? cleanPlan(opts.tA) : planFor(state, away, sA, sH, opts.neutral? 'neutral' : 'away');
  const side = (s, t) => ({ mid: s.mid*(1+T.PRESS_MID*t.r), att: s.att*(1+(t.m>0? T.ATT_UP : T.ATT_DOWN)*t.m),
    defEff: s.defEff*(1-(t.m>0? T.DEF_DOWN : T.DEF_UP)*t.m)*(1-(t.r>0? T.PRESS_DEF_HI : T.PRESS_DEF_LO)*t.r) });
  const eH = side(sH, tH), eA = side(sA, tA);
  const k = CFG.MID_K;
  const pH = Math.pow(eH.mid,k)/(Math.pow(eH.mid,k)+Math.pow(eA.mid,k));
  const underdogHome = opts.knockout && !opts.neutral && home.div>away.div;
  const hAdv = opts.neutral? 1 : (underdogHome? CFG.CUP_HOME_UNDERDOG : CFG.HOME_ADV), aAdv = opts.neutral? 1 : CFG.AWAY_ADV;
  const meet = (t, o) => (1+T.PASS_PRESS*t.p*o.r)*(1+T.SHOOT_BLOCK*t.s*(-o.m));   // direct into a high press, short against a low one; shooting from range at a side sitting deep
  const sd = t => CFG.MATCH_NOISE*(1+T.SHOOT_SD*t.s);
  const level = v => Math.exp(-(v*v-CFG.MATCH_NOISE*CFG.MATCH_NOISE)/2);                      // wider luck must not also mean more goals on average
  const sdH = sd(tH), sdA = sd(tA);
  const muH = CFG.BASE_GOALS*hAdv*Math.pow(2*pH,CFG.POSS_POW*(1-T.PASS_POSS*tH.p))*Math.pow(eH.att/eA.defEff,CFG.ATTDEF_POW)*meet(tH,tA)*level(sdH);
  const muA = CFG.BASE_GOALS*aAdv*Math.pow(2*(1-pH),CFG.POSS_POW*(1-T.PASS_POSS*tA.p))*Math.pow(eA.att/eH.defEff,CFG.ATTDEF_POW)*meet(tA,tH)*level(sdA);
  return { sH, sA, tH, tA, pH, muH, muA, sdH, sdA };
}

function playMatch(state, home, away, opts={}){
  const xiH = opts.xiH || autoSelect(state, home);
  const xiA = opts.xiA || autoSelect(state, away);
  const T = CFG.TACTICS, M = matchModel(state, home, away, xiH, xiA, opts), tH = M.tH, tA = M.tA;
  const pre = CFG.RECORDS.on? matchPre(M, xiH, xiA) : null;   // for the match statistics: read here, before the match spends anybody's fitness. No random number.
  const xgH = M.muH*Math.exp(rNorm(0,M.sdH));
  const xgA = M.muA*Math.exp(rNorm(0,M.sdA));
  let gH = poisson(xgH), gA = poisson(xgA);
  if (Math.abs(gH-gA)===1 && rand()<CFG.LATE_EQUALISER){ if (gH<gA) gH++; else gA++; }
  const scorers = [];
  for (let i=0;i<gH;i++) scorers.push({side:'H', p: pickScorer(xiH, tH), min: rInt(1,90)});
  for (let i=0;i<gA;i++) scorers.push({side:'A', p: pickScorer(xiA, tA), min: rInt(1,90)});
  let extra = null;
  if (opts.knockout && gH===gA){
    // extra time then penalties; extra-time goals are credited like any other
    const eH = poisson(xgH*0.3), eA = poisson(xgA*0.3);
    if (eH!==eA){ gH+=eH; gA+=eA; extra='aet'; creditExtraTime(scorers, xiH, xiA, eH, eA, tH, tA); }
    else { extra = rand()<0.5? 'pens-H':'pens-A'; }
  }
  scorers.sort((a,b)=>a.min-b.min);
  // fitness, apps, injuries, goals
  const injuries = [];
  const nH = xiH.length; let nth = 0;
  for (const x of [...xiH,...xiA]){
    x.p.apps++; { const r = (nth++<nH? tH : tA).r; x.p.fitness = clamp(x.p.fitness-(7+(r>0? T.PRESS_FIT_HI : r<0? -T.PRESS_FIT_LO : 0)), 30, 100); }
    const physio = (state.clubs[x.p.club]||{staff:{physio:1}}).staff.physio;
    const chance = CFG.INJURY_BASE*(x.p.fitness<70?2:1)*CFG.PHYSIO_INJ_CHANCE[physio];
    if (rand()<chance){ x.p.injury = Math.max(1, Math.round((1+Math.floor(Math.pow(rand(),2)*9))*CFG.PHYSIO_INJ_LEN[physio])); injuries.push(x.p); }
  }
  for (const s of scorers) if (!(s.et && CFG.FIXES.ET_GOALS_ONCE)) s.p.goals++;   // an extra-time goal was already added to his season by creditExtraTime: see CFG.FIXES
  // cards and suspensions
  const cards = [], bans = [];
  const C = CFG.CARD;
  const book = (x, side) => {
    const p = x.p; const chance = (C.yellow[x.slot]||0.05)*(1+T.PRESS_CARD*(side==='H'? tH : tA).r);
    if (rand()<C.straightRed){ cards.push({side, p, min: rInt(1,90), type:'R'}); p.reds = (p.reds||0)+1; const n = rInt(C.redBan[0], C.redBan[1]); p.ban = Math.max(p.ban||0, n); bans.push({p, n, why:'sent off'}); return; }
    if (rand()<chance){
      cards.push({side, p, min: rInt(1,90), type:'Y'}); p.yellows = (p.yellows||0)+1;
      if (rand()<C.second*chance){ cards.push({side, p, min: rInt(45,90), type:'R'}); p.reds = (p.reds||0)+1; p.ban = Math.max(p.ban||0, 1); bans.push({p, n:1, why:'two bookings'}); return; }
      const k = C.yellowBans.indexOf(p.yellows);
      if (k>=0){ const n = k+1; p.ban = Math.max(p.ban||0, n); bans.push({p, n, why:`${p.yellows} bookings`}); }
    }
  };
  for (const x of xiH) book(x,'H'); for (const x of xiA) book(x,'A');
  cards.sort((a,b)=>a.min-b.min);
  reconcileRecord(scorers, cards);
  // a suspended player serves his ban while the club plays without him
  const onPitch = new Set([...xiH,...xiA].map(x=>x.p.id));
  for (const c of [home, away]){ c.matches = (c.matches||0)+1; for (const p of squadOf(state,c)) if (p.ban>0 && !onPitch.has(p.id)) p.ban--; }
  const leaguePos = home.leaguePos||8;
  const att = opts.neutral? opts.finalAtt : attendanceFor(state, home, away, leaguePos, opts.demandMult||1);
  const rec = { home, away, gH, gA, scorers, extra, att, injuries, cards, bans, xiH, xiA, xgH, xgA };
  if (T.on){ rec.tH = tH; rec.tA = tA; rec.poss = M.pH; }      // the two plans and the home side's share of the ball: what the result was drawn from
  if (pre) Object.defineProperty(rec, '_pre', { value: pre, enumerable: false, configurable: true, writable: true });   // carried to matchStats; it is not listed among the match's fields and is never part of a saved game
  return rec;
}

// The record keeps time. Scorers' minutes and cards' minutes are drawn independently of each other, so a man could be
// booked a second time before his first booking, or score after he had been sent off. Nothing is redrawn here (every
// result, scorer, booking and statistic stays exactly as it was, and no random number is consumed, so a save made
// before this change plays on identically): the minutes are moved by arithmetic on the numbers already drawn.
function reconcileRecord(scorers, cards){
  const redOf = {}, yellowOf = {};
  for (const c of cards){ if (c.type==='R') redOf[c.p.id] = c; else if (c.type==='Y') yellowOf[c.p.id] = c; }
  // a second booking comes after the first
  for (const id in redOf){
    const r = redOf[id], y = yellowOf[id]; if (!y) continue;
    if (r.min < y.min){ const t = r.min; r.min = y.min; y.min = t; }
    if (r.min === y.min){ if (r.min < 90) r.min++; else y.min--; }
  }
  // nobody scores after he has been sent off
  for (const s of scorers){
    const r = redOf[s.p.id]; if (!r || s.min < r.min) continue;
    if (s.et){ r.min = Math.min(120, s.min + 1); if (r.min === s.min) s.min--; }        // an extra-time goal stays in extra time: the dismissal follows it
    else if (r.min >= 2){ s.min = 1 + (s.min % (r.min - 1)); }                          // the goal moves to before the dismissal (1 .. r.min-1)
    else { r.min = Math.min(90, s.min + 1); if (r.min === s.min) s.min--; }              // sent off in the first minute: the dismissal follows the goal instead
    const y = yellowOf[s.p.id]; if (y && y.min >= r.min) y.min = Math.max(1, r.min - 1); // and the first booking stays before the second
  }
  scorers.sort((a,b)=>a.min-b.min); cards.sort((a,b)=>a.min-b.min);
}

// ---------- Stage S: substitutions, with fatigue and injuries during the match (milestone 4). See CFG.SUBS. ----------
// The plan is MATCHDAY-STAGE-S-PLAN.md (John's decisions and clarifications of 7 December 2026, 17:22, in its section 0).
// With the rules off nothing here runs: every match is playMatch above, as it was.
//
// A match with the rules on is played minute by minute: subsStart settles the first half and keeps its record (mp.first), which
// nothing afterwards changes; subsHalfTime applies a side's half-time decisions; subsFinish plays the second half, extra time if
// the tie needs it and the shoot-out's winner, and returns a record shaped as playMatch's (with the minute by minute detail in
// rec.S); subsCommit then applies to the players what playMatch applies (appearances, fitness, injuries, goals, cards and bans,
// bans served). Every number is drawn from the match's own key by hashing (subsU): the kind of draw, the minute and the player or
// side, so the same minute meets the same luck whatever was decided before it (a second half with a substitution and the same
// second half without one differ only where the change alters the odds), and nothing depends on the order matches are played in.
//
// Within a minute, in this order (section 0.3): 1 goals (both sides' in the order of their time within the minute), 2 cards
// (a dismissal takes the man off), 3 knocks and injuries (an injured man leaves), 4 substitutions (injury and keeper cover first,
// then planned changes, judged on the state after 1 to 3; a man brought on in minute m plays from minute m+1), 5 fatigue. Today's
// late equaliser is not part of a match with the rules on (John, 8 December 2026, 13:44): every goal, late ones included, comes
// from the minutes themselves. With the rules off it stays, in playMatch, as it always was.
function subsOn(state){ return !!(CFG.SUBS.on && state && state.subs && state.season >= state.subs.from); }
// switch the rules on for a game from a season (a new game from its first; an existing one from its next, at S-c). The salt
// keeps a game's matches from being worked out in advance; it is drawn once and kept in the game.
function enableSubs(state, fromSeason){ if (state.subs) return state.subs; rngUse(state); const salt = Math.floor(rand()*4294967296)>>>0;
  state.subs = { from: fromSeason || state.season, salt, told: true, rng: rngA!==null? rngA : (Math.floor(Math.random()*4294967296)|0) };   // (the game's own random numbers from here: section on rngA above)
  rngOwn = subsOn(state); return state.subs; }
const SU = { LUCK: 1, GOAL: 2, TIME: 3, SCORER: 4, YEL: 5, RED: 6, YEL2: 7, KNOCK: 8, INJ: 9, INJLEN: 10, BAN: 11, PENS: 14, HALF: 15 };
function subsMix(h, v){ h = Math.imul(h ^ (v|0), 0x9E3779B1); h ^= h>>>15; h = Math.imul(h, 0x85EBCA77); h ^= h>>>13; return h; }
function subsU(seed, a, b, c, d){ let h = seed|0; h = subsMix(h, a); h = subsMix(h, b); h = subsMix(h, c||0); h = subsMix(h, d||0); h = Math.imul(h ^ (h>>>16), 0x7FEB352D); h ^= h>>>15; h = Math.imul(h, 0x846CA68B); h ^= h>>>16; return (h>>>0)/4294967296; }
function subsStr(s){ let h = 0x811C9DC5; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h>>>0; }
function subsKey(state, home, away, opts){
  let h = (state.subs && state.subs.salt)|0; for (const v of [state.season, state.week, home.id, away.id, subsStr(opts.comp || (opts.knockout? 'cup' : 'league')), opts.leg||0, opts.neutral? 1 : 0]) h = subsMix(h, v);
  return h>>>0; }
function poissonInv(u, l){ if (!(l > 0)) return 0; let k = 0, p = Math.exp(-l), c = p; while (u > c && k < 25){ k++; p *= l/k; c += p; } return k; }
// the two substitutes a club names when its manager names none: the best man left to cover the defence and midfield, and the best
// to cover midfield and attack (a goalkeeper only if asked)
function autoBench(state, club, xi, wantKeeper){
  const used = new Set(xi.map(x => x.p.id)), avail = squadOf(state, club).filter(p => available(p) && !used.has(p.id)), out = [];
  const best = (slots, ok) => { let b = null, bv = -1; for (const p of avail){ if (out.includes(p) || !ok(p)) continue; const v = Math.max(...slots.map(s => effSkill(p, s))); if (v > bv || (v===bv && b && p.id < b.id)){ b = p; bv = v; } } return b; };
  if (wantKeeper){ const k = best(['GK'], p => p.pos==='GK'); if (k) out.push(k); }
  const d = best(['DEF','MID'], p => p.pos!=='GK'); if (d && out.length < CFG.SUBS.BENCH) out.push(d);
  const f = best(['MID','FWD'], p => p.pos!=='GK'); if (f && out.length < CFG.SUBS.BENCH) out.push(f);
  return out; }
// the bench a club takes into a match. With no names: the assistant's (autoBench). With names: as the manager named them; with
// CFG.SUBS.FILL_BENCH on, a named man who cannot sit on the bench is replaced by the assistant's choice among the rest (a keeper
// for a keeper), and fewer than two only if nobody fit is left. Returns the bench, whether it is the assistant's, the stand-ins
// (each with the man he stands in for and why) and the named men left out. Nothing here changes the manager's own names.
function subsBenchFor(state, club, xi, named){
  const xiIds = new Set(xi.map(x => x.p.id)), P = b => typeof b==='number'? state.players[b] : b;
  if (!named) return { list: autoBench(state, club, xi), auto: true, fill: [], out: [] };   // (an empty list stays empty, as before)
  if (!CFG.SUBS.FILL_BENCH) return { list: named.map(P).filter(p => p && available(p) && !xiIds.has(p.id)).slice(0, CFG.SUBS.BENCH), auto: false, fill: [], out: [] };
  const keep = [], out = [];
  for (const b of named.slice(0, CFG.SUBS.BENCH)){ const p = P(b), id = typeof b==='number'? b : (p && p.id);
    const why = !p || p.club!==club.id? 'no longer at the club' : xiIds.has(p.id)? 'in the side' : p.injury > 0? 'injured' : p.ban > 0? 'suspended' : null;
    if (why) out.push({ id, name: p? p.name : '', pos: p? p.pos : null, why, at: keep.length + out.length }); else keep.push(p); }
  if (!out.length) return { list: keep, auto: false, fill: [], out };
  const pool = autoBench(state, club, xi.concat(keep.map(p => ({ p }))), out.some(o => o.pos==='GK'));
  const list = named.slice(0, CFG.SUBS.BENCH).map(() => null), fill = []; let k = 0;
  for (const p of keep){ while (out.some(o => o.at===k)) k++; list[k++] = p; }
  for (const o of out){ const r = pool.find(q => !keep.includes(q) && !fill.some(f => f.p===q)); if (!r) continue; list[o.at] = r; fill.push({ p: r, for: o.id, forName: o.name, why: o.why }); }
  return { list: list.filter(Boolean), auto: false, fill, out }; }
function subsCleanPlanned(list){ return (list||[]).slice(0, CFG.SUBS.CHANGES).filter(c => c && c.on!==undefined && c.off!==undefined).map(c => ({ on: +c.on, off: +c.off, minute: c.minute? Math.max(1, Math.min(120, Math.round(c.minute))) : null, cond: c.cond || null, from: c.from || CFG.SUBS.CONDITIONAL_FROM, slot: c.slot || null, state: 'pending' })); }
// a side as the match holds it
function subsSide(state, club, xi, k, plan, opts){
  const xiIds = new Set(xi.map(x => x.p.id));
  const bench = subsBenchFor(state, club, xi, opts['bench'+k]).list;
  return { k, club, plan: cleanPlan(plan), plan0: cleanPlan(plan), men: xi.map(x => ({ p: x.p, slot: x.slot, line: x.slot, on: 0, off: null, why: null, f: 0, fit0: x.p.fitness, booked: 0, yc: 0, knock: false, injured: false })),
    bench, used: 0, planned: subsCleanPlanned(opts['planned'+k]!==undefined? opts['planned'+k] : subsAIFor(state, club, opts) && CFG.SUBS.AI.planned? subsAIPlan(state, club, xi, bench, opts, plan) : []), cover: Object.assign({ GK: 'best', DEF: 'best', MID: 'best', FWD: 'best' }, opts['cover'+k] || {}), changes: [], lapsed: [], short: 0 }; }
const subsOnPitch = sd => sd.men.filter(x => x.off===null);
const subsDuring = (x, t) => x.on < t && (x.off===null || x.off >= t);        // on the pitch during minute t (from t-1 to t)
function subsStart(state, home, away, opts={}){
  const S = CFG.SUBS, MECH = Object.assign({}, S.MECH, opts.mech||{});
  const xiH = opts.xiH || autoSelect(state, home), xiA = opts.xiA || autoSelect(state, away);
  const M = matchModel(state, home, away, xiH, xiA, opts), key = subsKey(state, home, away, opts);
  const nrm = (u, v) => Math.sqrt(-2*Math.log(1 - u))*Math.cos(2*Math.PI*v);   // as rNorm, from the match's own numbers
  const mp = { state, home, away, opts, MECH, key, M, sides: [subsSide(state, home, xiH, 'H', M.tH, opts), subsSide(state, away, xiA, 'A', M.tA, opts)],
    ln: [M.sdH*nrm(subsU(key, SU.LUCK, 0, 0, 0), subsU(key, SU.LUCK, 0, 0, 1)), M.sdA*nrm(subsU(key, SU.LUCK, 0, 1, 0), subsU(key, SU.LUCK, 0, 1, 1))],
    g: [0, 0], scorers: [], cards: [], injuries: [], knocks: [], rates: [[0], [0]], mu: [M.muH, M.muA], first: null, minute: 0, done: false, extra: null, total: 90 };
  mp.pre = CFG.RECORDS.on? matchPre(M, xiH, xiA) : null;
  mp.planned0 = mp.sides.map(sd => sd.planned.map(p => ({ on: p.on, off: p.off, minute: p.minute, cond: p.cond, slot: p.slot })));
  for (const sd of mp.sides) subsLogSlots(sd, 0);
  subsRecompute(mp);
  subsPlay(mp, 1, 45);
  mp.first = subsSnapshot(mp);
  return mp; }
// each side's strength from the men on the pitch now, as tired as they are; the goals a minute follow from it
function subsRecompute(mp){
  const S = CFG.SUBS, E = S.FATIGUE, list = sd => sd.men.filter(x => x.off===null || (!mp.MECH.reds && x.why==='sent off') || (!mp.MECH.injuries && x.why==='injured')).map(x => ({ p: x.p, slot: x.slot, mf: mp.MECH.fatigue? Math.max(E.FLOOR, 1 - E.EFFECT*x.f) : 1 }));
  const [H, A] = mp.sides; const m = matchModel(mp.state, mp.home, mp.away, list(H), list(A), Object.assign({}, mp.opts, { tH: H.plan, tA: A.plan }));
  mp.mu = [m.muH, m.muA]; }
function subsCond(x){ return Math.round(x.fit0 - CFG.SUBS.FATIGUE.COND*x.f); }   // his condition as the manager sees it
function subsPickScorer(men, plan, u){
  const T = CFG.TACTICS, s = plan? plan.s : 0, W = { FWD: 5*(1-T.SHOOT_FWD*s), MID: 2.5*(1+T.SHOOT_MID*s), DEF: 0.7, GK: 0.02 };
  const list = men.slice().sort((a, b) => a.p.id - b.p.id), w = list.map(x => effSkill(x.p, x.slot)*W[x.slot]); let t = u*w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++){ t -= w[i]; if (t <= 0) return list[i]; } return list[list.length - 1]; }
// play minutes a to b (inclusive)
function subsPlay(mp, a, b){
  const S = CFG.SUBS, C = CFG.CARD, T = CFG.TACTICS, E = S.FATIGUE, I = S.INJ, key = mp.key;
  const hz = p => -Math.log(1 - Math.min(0.999, p));
  for (let m = a; m <= b; m++){
    mp.minute = m;
    if (mp.MECH.fatigue && m > 1 && (m - 1) % E.EVERY === 0) subsRecompute(mp);
    const per = m > 90? 0.3/30 : 1/90, rate = [0, 1].map(s => mp.mu[s]*Math.exp(mp.ln[s])*per);
    mp.rates[0][m] = rate[0]; mp.rates[1][m] = rate[1];
    let changed = false;
    // 1. goals
    const goals = []; for (const s of [0, 1]){ const n = poissonInv(subsU(key, SU.GOAL, m, s, 0), rate[s]); for (let j = 0; j < n; j++) goals.push({ s, j, t: subsU(key, SU.TIME, m, s, j) }); }
    goals.sort((x, y) => x.t - y.t || x.s - y.s);
    for (const g of goals){ const sd = mp.sides[g.s], men = sd.men.filter(x => x.off===null && !(x.injured && mp.MECH.injuries)); if (!men.length) continue;
      const x = subsPickScorer(men, sd.plan, subsU(key, SU.SCORER, m, g.s, g.j)); mp.g[g.s]++; mp.scorers.push(Object.assign({ side: sd.k, p: x.p, min: m }, m > 90? { et: true } : {})); }
    // 2. cards
    for (const sd of mp.sides){ for (const x of sd.men.slice().sort((p, q) => p.p.id - q.p.id)){ if (x.off!==null) continue; const id = x.p.id;
      const cy = (C.yellow[x.slot]||0.05)*(1+T.PRESS_CARD*sd.plan.r);
      if (subsU(key, SU.RED, m, id, 0) < hz(C.straightRed)/90){ mp.cards.push({ side: sd.k, p: x.p, min: m, type: 'R', straight: true }); x.off = m; x.why = 'sent off'; changed = true; continue; }
      if (!x.booked){ if (subsU(key, SU.YEL, m, id, 0) < hz(cy)/90){ mp.cards.push({ side: sd.k, p: x.p, min: m, type: 'Y' }); x.booked = 1; x.yc = cy; } }
      else if (x.booked===1){ if (subsU(key, SU.YEL2, m, id, 0) < hz(C.second*x.yc)/45 && mp.cards.some(c => c.p===x.p && c.type==='Y' && c.min < m)){ mp.cards.push({ side: sd.k, p: x.p, min: m, type: 'R', second: true }); x.booked = 2; x.off = m; x.why = 'sent off'; changed = true; } } } }
    // 3. knocks and injuries
    for (const sd of mp.sides){ const physio = (mp.state.clubs[sd.club.id]||{ staff: { physio: 1 } }).staff.physio, press = sd.plan0.r;
      for (const x of sd.men.slice().sort((p, q) => p.p.id - q.p.id)){ if (x.off!==null || x.injured) continue; const id = x.p.id;
        const after = x.fit0 - (7 + (press>0? T.PRESS_FIT_HI : press<0? -T.PRESS_FIT_LO : 0));
        let h = hz(CFG.INJURY_BASE*(after<70? 2 : 1)*CFG.PHYSIO_INJ_CHANCE[physio])/90;
        if (mp.MECH.injuries) h *= I.SCALE*(1 + I.FATIGUE*x.f)*(x.knock? I.KNOCK_MULT : 1);
        if (subsU(key, SU.INJ, m, id, 0) < h){ const u = subsU(key, SU.INJLEN, m, id, 0), weeks = Math.max(1, Math.round((1+Math.floor(Math.pow(u, 2)*9))*CFG.PHYSIO_INJ_LEN[physio]));
          mp.injuries.push({ side: sd.k, p: x.p, min: m, weeks }); x.injured = true; if (mp.MECH.injuries){ x.off = m; x.why = 'injured'; changed = true; } continue; }
        if (mp.MECH.injuries && !x.knock && subsU(key, SU.KNOCK, m, id, 0) < hz(I.KNOCK)/90){ x.knock = true; mp.knocks.push({ side: sd.k, p: x.p, min: m }); } } }
    // 4. substitutions
    for (const sd of mp.sides) if (subsStep(mp, sd, m)) changed = true;
    // 5. fatigue
    // (every man on the pitch during this minute tires by it, the man who went off at its end included; the man who came on at its end not)
    for (const sd of mp.sides){ for (const x of sd.men){ if (!subsDuring(x, m)) continue; x.f += (E[x.slot]||E.MID)*(1 + E.PRESS*sd.plan.r)*(1 + E.FIT*Math.max(0, 90 - x.fit0)/30); } }
    if (changed) subsRecompute(mp);
    for (const sd of mp.sides) subsLogSlots(sd, m);   // (S-d: who stood where, for the pictures; nothing reads it in the match)
  } }
// a change: the bench man on for the man off, in the slot given (or the one he leaves)
function subsChange(mp, sd, m, onP, offX, why, slot){
  const S = CFG.SUBS; if (sd.used >= S.CHANGES || !onP || !sd.bench.includes(onP) || sd.men.some(x => x.p===onP)) return false;
  const x = { p: onP, slot: slot || offX.slot, line: slot || offX.slot, on: m, off: null, why: null, f: 0, fit0: onP.fitness, booked: 0, yc: 0, knock: false, injured: false };
  if (offX.off===null){ offX.off = m; offX.why = 'substituted'; }
  sd.men.push(x); sd.used++; sd.changes.push({ min: m, on: onP, off: offX.p, why });
  if (mp.pre){ const v = effSkill(onP, x.slot); mp.pre.e[onP.id] = v; mp.pre.c[onP.id] = onP.skill>0? v/onP.skill : 1; }
  return true; }
const subsBenchLeft = sd => sd.bench.filter(p => !sd.men.some(x => x.p===p));
function subsBestFor(list, slot){ let b = null, bv = -1; for (const p of list){ const v = effSkill(p, slot); if (v > bv || (v===bv && b && p.id < b.id)){ b = p; bv = v; } } return b; }
// with no keeper on the pitch: the outfield man best in goal goes in (worth what the engine has always made a man out of position)
function subsKeeperFromField(sd){ const field = subsOnPitch(sd).filter(x => x.slot!=='GK'); if (!field.length || subsOnPitch(sd).some(x => x.slot==='GK')) return null;
  let b = null, bv = -1; for (const x of field){ const v = effSkill(x.p, 'GK'); if (v > bv || (v===bv && b && x.p.id < b.p.id)){ b = x; bv = v; } } const was = b.slot; b.slot = 'GK'; return was; }
function subsStep(mp, sd, m){
  const S = CFG.SUBS; let changed = false;
  if (!mp.MECH.subs){ for (const x of sd.men) if (x.off===m && x.slot==='GK' && ((x.why==='injured' && mp.MECH.injuries) || (x.why==='sent off' && mp.MECH.reds))){ subsKeeperFromField(sd); changed = true; } return changed; }
  // a. injury cover, and the keeper's: for each man who left in this minute
  for (const x of sd.men.filter(y => y.off===m && ((y.why==='injured' && mp.MECH.injuries) || (y.why==='sent off' && mp.MECH.reds)))){
    const left = subsBenchLeft(sd), rule = sd.cover[x.slot] || 'best';
    if (x.why==='injured'){
      if (sd.used < S.CHANGES && left.length && rule!=='none'){
        const named = typeof rule==='number'? left.find(p => p.id===rule) : null;
        if (x.slot==='GK'){ const gk = named || left.find(p => p.pos==='GK');
          if (gk){ subsChange(mp, sd, m, gk, x, 'injury', 'GK'); }
          else { const was = subsKeeperFromField(sd); const sub = named || subsBestFor(left, was || 'MID'); if (sub) subsChange(mp, sd, m, sub, x, 'injury', was || 'MID'); } }
        else subsChange(mp, sd, m, named || subsBestFor(left, x.slot), x, 'injury', x.slot);
      } else if (x.slot==='GK') subsKeeperFromField(sd);
      changed = true; continue; }
    // sent off: never replaced. A keeper sent off: a named substitute keeper may come on for an outfield man (the side stays one
    // short), otherwise an outfield man goes in goal
    if (x.slot==='GK'){ const gk = left.find(p => p.pos==='GK');
      if (gk && sd.used < S.CHANGES && rule!=='none' && mp.MECH.reds){ const field = subsOnPitch(sd).filter(y => y.slot!=='GK'); let w = null, wv = Infinity;
        for (const y of field){ const v = effSkill(y.p, y.slot)*(y.slot==='FWD'? 0.8 : 1); if (v < wv || (v===wv && w && y.p.id > w.p.id)){ w = y; wv = v; } }   // a forward goes first
        if (w){ subsChange(mp, sd, m, gk, w, 'keeper', 'GK'); } else subsKeeperFromField(sd); }
      else subsKeeperFromField(sd);
      changed = true; } }
  // b. planned changes whose minute or condition has come
  for (const pc of sd.planned){ if (pc.state!=='pending') continue;
    const due = pc.minute? m===pc.minute : m >= pc.from; if (!due) continue;
    const offX = sd.men.find(x => x.p.id===pc.off), onP = sd.bench.find(p => p.id===pc.on);
    const lapse = why => { pc.state = 'lapsed'; pc.why = why; pc.at = m; sd.lapsed.push({ min: m, on: pc.on, off: pc.off, why, minute: pc.minute, cond: pc.cond }); };
    if (!offX || offX.off!==null){ lapse(offX && offX.why==='sent off'? 'he was sent off' : offX && offX.why==='injured'? 'he was injured' : 'he had already gone off'); continue; }
    if (!onP || sd.men.some(x => x.p===onP)){ lapse(!onP && CFG.SUBS.FILL_BENCH? 'the substitute was not on the bench' : 'the substitute was already on'); continue; }
    if (sd.used >= S.CHANGES){ lapse('no substitutions left'); continue; }
    const ok = subsCondMet(mp, sd, pc, offX);
    if (!ok){ if (pc.minute) lapse('the condition was not met at ' + pc.minute); continue; }
    if (subsChange(mp, sd, m, onP, offX, 'planned', pc.slot || offX.slot)){ pc.state = 'done'; pc.at = m; changed = true; } }
  return changed; }
function subsCondMet(mp, sd, pc, offX){
  const c = pc.cond; if (!c) return true; const s = sd.k==='H'? 0 : 1, gf = mp.g[s], ga = mp.g[1-s];
  if (c==='winning') return gf > ga; if (c==='drawing') return gf===ga; if (c==='losing') return gf < ga; if (c==='booked') return offX.booked > 0;
  if (typeof c==='object' && c.fitBelow) return subsCond(offX) < c.fitBelow;
  return false; }
// a side's formation: the men on the pitch put into the shape asked for, by today's selection rules among them
// a side's formation: the men on the pitch put into the shape asked for, by today's selection rules among them. subsAssign works it out
// without changing anything (the computer managers weigh shapes with it); subsReslot applies it.
function subsAssign(men, formationName){
  const fm = FORMATIONS[formationName]; if (!fm) return null; const keeper = men.find(x => x.slot==='GK'), field = men.filter(x => x!==keeper), used = new Set(), want = [['DEF', fm.d], ['MID', fm.m], ['FWD', fm.f]];
  const assign = {};
  for (const [slot, n] of want){ const c = field.filter(x => x.p.pos===slot && !used.has(x)).sort((a, b) => effSkill(b.p, slot) - effSkill(a.p, slot) || a.p.id - b.p.id); for (let i = 0; i < n && i < c.length; i++){ used.add(c[i]); assign[c[i].p.id] = slot; } }
  for (const [slot, n] of want){ let have = Object.values(assign).filter(v => v===slot).length; if (have >= n) continue;
    const c = field.filter(x => !used.has(x)).sort((a, b) => effSkill(b.p, slot) - effSkill(a.p, slot) || a.p.id - b.p.id); for (const x of c){ if (have >= n) break; used.add(x); assign[x.p.id] = slot; have++; } }
  for (const x of field) if (!assign[x.p.id]) assign[x.p.id] = x.slot;
  if (keeper) assign[keeper.p.id] = 'GK';
  return assign; }
function subsReslot(sd, formationName){
  const assign = subsAssign(subsOnPitch(sd), formationName); if (!assign) return false;
  for (const x of subsOnPitch(sd)) x.slot = assign[x.p.id] || x.slot;
  sd.formation = formationName; return true; }
// Stage S, S-d: where each man stood, noted whenever it changed (a substitute on, a new shape, an outfield man in goal), for the
// pictures: [minute, [[id, slot], ...]] for the men on the pitch. The match never reads it.
function subsLogSlots(sd, m){ const now = subsOnPitch(sd).map(x => [x.p.id, x.slot]), sig = now.map(x => x.join(':')).join(','); if (sig===sd.slotSig) return; sd.slotSig = sig; (sd.slotLog || (sd.slotLog = [])).push([m, now]); }
// Stage S, S-d: the match statistics of one part of a match with the rules on: part 1 the first half, part 2 the rest. The record's
// shots by player, assists and penalties and free kicks are made a part at a time, by the method of milestone 3 and stage B1 applied
// to that part's own goals, cards, minutes and chances, so that the first half's are settled at half-time and never move.
// subsPart: the part as a record shaped for matchStats' and setPieces' methods; from the match under way (part 1, at half-time) or
// from the finished record (part 2).
function subsPart(mp, part, rec){
  const lo = part===1? 1 : 46, hi = part===1? 45 : (rec? rec.S.total : mp.total), within = v => v >= lo && v <= hi;
  const src = rec || { scorers: mp.scorers, cards: mp.cards };
  const sides = mp.sides, xi = s => sides[s].men.filter(x => x.on < hi && (x.off===null || x.off >= lo)).map(x => ({ p: x.p, slot: x.line }));
  const spans = {}; for (const sd of sides) for (const x of sd.men){ const off = x.off===null? hi : x.off; spans[x.p.id] = [Math.max(x.on, lo - 1), Math.min(off, hi)]; }
  const goals = src.scorers.filter(k => within(k.min)), cards = src.cards.filter(c => within(c.min)), g = sd => goals.filter(k => k.side===sd.k).length;
  const xg = s => { let t = 0; for (let m = lo; m <= Math.min(hi, 120); m++) t += mp.rates[s][m]||0; return t; };
  return { xiH: xi(0), xiA: xi(1), scorers: goals, cards, gH: g(sides[0]), gA: g(sides[1]), xgH: xg(0), xgA: xg(1), extra: hi > 90? 'aet' : null, tH: sides[0].plan0, tA: sides[1].plan0,
    S: { spans, total: hi - lo + 1 }, spLo: lo, spHi: hi, len: hi - lo + 1, goals0: part===1? 0 : src.scorers.filter(k => k.min < lo).length, cards0: part===1? 0 : src.cards.filter(c => c.min < lo).length }; }
function subsPartStats(state, m, pre, rnd){
  const C = CFG.RECORDS, S = C.SHOTS, A = C.ASSIST, shots = {}, target = {}, team = { sh: [0, 0], so: [0, 0] }, as = [];
  if (!C.on || !pre) return null;
  const W = plan => { const T = CFG.TACTICS, s = plan? plan.s : 0; return { FWD: 5*(1-T.SHOOT_FWD*s), MID: 2.5*(1+T.SHOOT_MID*s), DEF: 0.7, GK: 0.02 }; };
  const pick = (xi, weight) => { const w = xi.map(x => Math.max(0, weight(x))); let t = rnd()*w.reduce((a, b) => a + b, 0); for (let i=0;i<xi.length;i++){ t -= w[i]; if (t<=0) return xi[i]; } return xi[xi.length-1]; };
  ['H','A'].forEach((side, i) => { const xi = side==='H'? m.xiH : m.xiA, g = side==='H'? m.gH : m.gA, xg = side==='H'? m.xgH : m.xgA, plan = (side==='H'? m.tH : m.tA) || BALANCED, w = W(plan);
    for (const x of xi){ shots[x.p.id] = 0; target[x.p.id] = 0; }
    for (const k of m.scorers) if (k.side===side && shots[k.p.id]!==undefined){ shots[k.p.id]++; target[k.p.id]++; }
    const eq = xg*90/m.len, worth = eq<=S.KNEE? eq : S.KNEE + S.OVER*(eq-S.KNEE);                                  // the part's chances as a whole match's
    const perMatch = Math.max(0.5, (S.BASE + S.PER_XG*worth)*(1+S.STYLE*plan.s) - Math.min(eq, S.BASE + S.PER_XG*worth - 1));
    const others = poissonFrom(rnd, perMatch*m.len/90), pT = S.TARGET*(1-S.TARGET_STYLE*plan.s);
    const share = x => { const sp = m.S.spans[x.p.id]; return Math.max(0, sp[1] - sp[0])/m.len; };
    const wt = xi.map(x => Math.max(0, (pre.e[x.p.id]||0)*w[x.slot]*share(x))), all = wt.reduce((a, b) => a + b, 0);
    let on = 0; if (all > 0) for (let n=0;n<others;n++){ let t = rnd()*all, j = 0; while (j<xi.length-1 && (t -= wt[j])>0) j++; const id = xi[j].p.id, hit = rnd()<pT; shots[id]++; if (hit){ target[id]++; on++; } }
    team.sh[i] = g + (all > 0? others : 0); team.so[i] = g + on; });
  for (const k of m.scorers){ const xi = k.side==='H'? m.xiH : m.xiA, plan = (k.side==='H'? m.tH : m.tA) || BALANCED;
    const mates = xi.filter(x => x.p!==k.p && m.S.spans[x.p.id][0] < k.min && m.S.spans[x.p.id][1] >= k.min);
    const none = rnd()<A.NONE; if (none || !mates.length){ as.push(0); continue; }
    as.push(pick(mates, x => Math.pow(pre.e[x.p.id]||0, A.POWER)*A.W[x.slot]*(x.slot==='DEF'? 1+A.DIRECT_DEF*plan.p : x.slot==='GK'? 1+A.DIRECT_GK*plan.p : 1)).p.id); }
  const sp = (C.SETPIECE && C.SETPIECE.on)? setPieces(m, pre, shots, target, as, team, rnd).map(e => { const o = e.slice(); if (o[5] >= 0) o[5] += m.goals0; if (o[9] >= 0) o[9] += m.cards0; return o; }) : null;
  const ids = o => Object.fromEntries(Object.keys(o).map(k => [k, o[k]]));
  return { sh: ids(shots), so: ids(target), team, as, sp }; }
// the whole match's statistics with the rules on: the first half's, settled at half-time (the first-half record's st), and the rest's
function subsSplitStats(state, m, pre){
  const a = m.S.first.st, b = subsPartStats(state, subsPart(m._mp, 2, m), pre, mulberry32((matchSeed(state, m) ^ 0x2D5B1A07)>>>0)); if (!a || !b) return null;
  const sh = {}, so = {}; for (const x of m.xiH.concat(m.xiA)){ const id = x.p.id; sh[id] = (a.sh[id]||0) + (b.sh[id]||0); so[id] = (a.so[id]||0) + (b.so[id]||0); }
  const sp = (a.sp && b.sp)? a.sp.concat(b.sp).sort((x, y) => x[2]-y[2] || x[1]-y[1]) : null;
  return { sh, so, team: { sh: [a.team.sh[0] + b.team.sh[0], a.team.sh[1] + b.team.sh[1]], so: [a.team.so[0] + b.team.so[0], a.team.so[1] + b.team.so[1]] }, as: a.as.concat(b.as), sp }; }
// The first half as it was: kept once, and never changed afterwards.
function subsSnapshot(mp){
  const ev = { g: mp.g.slice(), scorers: mp.scorers.map(s => [s.side, s.p.id, s.min]), cards: mp.cards.map(c => [c.side, c.p.id, c.min, c.type]), injuries: mp.injuries.map(i => [i.side, i.p.id, i.min, i.weeks]), knocks: mp.knocks.map(k => [k.side, k.p.id, k.min]),
    sides: mp.sides.map(sd => ({ men: sd.men.map(x => [x.p.id, x.slot, x.on, x.off, x.why, Math.round(1000*x.f)/1000, x.booked, x.knock? 1 : 0, subsCond(x)]), changes: sd.changes.map(c => [c.min, c.on.id, c.off.id, c.why]), lapsed: sd.lapsed.map(l => [l.min, l.on, l.off, l.why]), used: sd.used })),
    rates: [mp.rates[0].slice(0, 46), mp.rates[1].slice(0, 46)] };
  ev.ratings = subsHalfRatings(mp);
  // (S-d) for the pictures of the first half, which are drawn from this alone: the possession and plans the match began with, where
  // each man stood, and the first half's own statistics (who shot, the assists, which goals were penalties or free kicks), settled
  // here once so that nothing of the second half can change them
  ev.poss = mp.M.pH; ev.plans = mp.sides.map(sd => Object.assign({}, sd.plan0)); ev.bench = mp.sides.map(sd => sd.bench.map(p => p.id)); ev.slots = mp.sides.map(sd => (sd.slotLog || []).map(e => [e[0], e[1].map(x => x.slice())]));
  ev.st = subsPartStats(mp.state, subsPart(mp, 1), mp.pre, mulberry32(subsMix(mp.key, 0x5D1F57A7)>>>0));
  if (CFG.INCIDENTS.on) ev.inc = subsPartIncidents(mp, 1, null, ev.st && ev.st.sp);   // (Stage D: the first half's offsides and disallowed goals, settled here with the rest of it)
  if (CFG.INCIDENTS.on && CFG.DRAMA.on) ev.dr = subsPartDrama(mp, 1, null, ev.st && ev.st.sp, ev.inc);   // (Stage D, D-b: the first half's appeals, consultations and confrontations, settled here too)
  return JSON.parse(JSON.stringify(ev)); }
// Stage D: one part's offsides and disallowed goals, with the rules on: from that part's own record and its own numbers
function subsPartIncidents(mp, part, rec, sp){ const P = subsPart(mp, part, rec), lo = P.spLo, hi = P.spHi, within = v => v >= lo && v <= hi;
  const extra = []; for (const sd of mp.sides) for (const c of sd.changes) if (within(c.min)) extra.push(c.min); for (const i of mp.injuries) if (within(i.min)) extra.push(i.min);
  return incidentsOf(P, incidentBusy(P, (sp||[]).filter(e => within(e[2])), extra), mulberry32(subsMix(mp.key, part===1? 0x0FF51DE5 : 0x0FF52DE5)>>>0)); }
// First-half ratings for the half-time screen: the milestone 3 method on the first half's own record
function subsHalfRatings(mp){ const out = {}; const r = subsRate(mp, 45, mp.g.slice()); for (const id in r) out[id] = r[id]; return out; }
// What a manager may see at half-time (section 6.1 and decision 6): his own side in full; of the other side, only what is public
function subsHalfTimeView(mp, s){
  const sd = mp.sides[s], op = mp.sides[1-s], f = mp.first, rating = f.ratings;
  const pub = sd2 => ({ goals: mp.scorers.filter(x => x.side===sd2.k).map(x => ({ id: x.p.id, name: x.p.name, min: x.min })), cards: mp.cards.filter(c => c.side===sd2.k).map(c => ({ id: c.p.id, name: c.p.name, min: c.min, type: c.type })),
    injuries: mp.injuries.filter(i => i.side===sd2.k && mp.MECH.injuries).map(i => ({ id: i.p.id, name: i.p.name, min: i.min })), changes: sd2.changes.map(c => ({ min: c.min, on: c.on.name, off: c.off.name })), bench: sd2.bench.map(p => ({ id: p.id, name: p.name, pos: p.pos })) });
  return { score: s===0? [mp.g[0], mp.g[1]] : [mp.g[1], mp.g[0]], minute: 45,
    mine: Object.assign(pub(sd), { players: subsOnPitch(sd).map(x => ({ id: x.p.id, name: x.p.name, slot: x.slot, pos: x.p.pos, outOfPosition: x.p.pos!==x.slot, condition: subsCond(x), rating: rating[x.p.id]===undefined? null : rating[x.p.id], booked: x.booked > 0, knock: x.knock })),
      benchLeft: subsBenchLeft(sd).map(p => ({ id: p.id, name: p.name, pos: p.pos, fitness: p.fitness })), changesLeft: CFG.SUBS.CHANGES - sd.used, planned: sd.planned.filter(p => p.state==='pending').map(p => Object.assign({}, p)), formation: sd.formation || sd.club.formation, plan: Object.assign({}, sd.plan) }),
    theirs: Object.assign(pub(op), { bench: op.bench.map(p => ({ id: p.id, name: p.name, pos: p.pos })).sort((a, b) => a.id - b.id), onPitch: subsOnPitch(op).map(x => ({ id: x.p.id, name: x.p.name, slot: x.slot, pos: x.p.pos })) }) }; }
// A side's half-time decisions: { changes: [{ on, off, slot? }], formation, plan, planned }. Each is checked; anything not allowed
// is left out and reported back. Nothing here touches the club's own formation or plan for later matches.
function subsHalfTime(mp, s, d){
  const S = CFG.SUBS, sd = mp.sides[s], out = { made: [], refused: [] }; if (!d || mp.done || !mp.first) return out;
  const allowSubs = mp.MECH.subs, allowTac = mp.MECH.halftime;
  if (allowTac && d.formation && FORMATIONS[d.formation]) subsReslot(sd, d.formation);
  for (const c of (d.changes||[])){ const onP = sd.bench.find(p => p.id===+c.on), offX = sd.men.find(x => x.p.id===+c.off && x.off===null);
    if (allowSubs && onP && offX && subsChange(mp, sd, 45, onP, offX, 'half-time', c.slot || offX.slot)) out.made.push(c); else out.refused.push(c); }
  if (allowTac && d.plan) sd.plan = cleanPlan(Object.assign({}, sd.plan, d.plan));
  if (d.planned) sd.planned = sd.planned.filter(p => p.state!=='pending').concat(subsCleanPlanned(d.planned).slice(0, Math.max(0, S.CHANGES - sd.used)));
  mp.ht = mp.ht || [null, null]; mp.ht[s] = { changes: out.made.map(c => ({ on: +c.on, off: +c.off, slot: c.slot || null })), formation: allowTac && d.formation && FORMATIONS[d.formation]? d.formation : null, plan: allowTac && d.plan? Object.assign({}, sd.plan) : null, planned: sd.planned.filter(p => p.state==='pending').length };
  for (const sd of mp.sides) subsLogSlots(sd, 45);
  subsRecompute(mp); return out; }
// the second half, extra time if the tie needs it, and the shoot-out's winner; the record, shaped as playMatch's
function subsFinish(mp){
  if (mp.done) return mp.rec; const opts = mp.opts, key = mp.key;
  subsPlay(mp, 46, 90);
  const dec = opts.decide || (opts.leg1? subsLegDecide(opts.leg1) : opts.knockout? { et: (h, a) => h===a, pens: (h, a) => h===a } : null);
  let extra = null;
  if (dec && dec.et(mp.g[0], mp.g[1])){ subsPlay(mp, 91, 120); mp.total = 120; extra = 'aet';
    if (dec.pens(mp.g[0], mp.g[1])) extra = subsU(key, SU.PENS, 120, 0, 0) < 0.5? 'pens-H' : 'pens-A'; }
  for (const sd of mp.sides) for (const pc of sd.planned) if (pc.state==='pending'){ pc.state = 'lapsed'; const why = pc.minute && pc.minute > 90 && mp.total===90? 'no extra time' : pc.minute? 'the time never came' : 'the condition was never met'; pc.why = why; sd.lapsed.push({ min: null, on: pc.on, off: pc.off, why, minute: pc.minute, cond: pc.cond }); }
  mp.extra = extra; mp.done = true;
  const [H, A] = mp.sides, state = mp.state, total = mp.total;
  mp.scorers.sort((a, b) => a.min - b.min); mp.cards.sort((a, b) => a.min - b.min);
  const played = sd => sd.men.map(x => ({ p: x.p, slot: x.line }));
  const spans = {}; for (const sd of mp.sides) for (const x of sd.men) spans[x.p.id] = [x.on, x.off===null? total : x.off];
  const leaguePos = mp.home.leaguePos||8, att = opts.neutral? opts.finalAtt : attendanceFor(state, mp.home, mp.away, leaguePos, opts.demandMult||1);
  const xg = s => { let t = 0; for (let m = 1; m <= 90; m++) t += mp.rates[s][m]||0; return t; };
  const rec = { home: mp.home, away: mp.away, gH: mp.g[0], gA: mp.g[1], scorers: mp.scorers, extra, att, injuries: mp.injuries.map(i => i.p), cards: mp.cards, bans: [], xiH: played(H), xiA: played(A), xgH: xg(0), xgA: xg(1) };
  if (CFG.TACTICS.on){ rec.tH = H.plan0; rec.tA = A.plan0; rec.poss = mp.M.pH; }
  rec.S = { spans, total, first: mp.first, rates: mp.rates, injuries: mp.injuries.map(i => ({ side: i.side, id: i.p.id, min: i.min, weeks: i.weeks })), knocks: mp.knocks.map(k => ({ side: k.side, id: k.p.id, min: k.min })),
    changes: mp.sides.map(sd => sd.changes.map(c => ({ min: c.min, on: c.on.id, off: c.off.id, why: c.why }))), lapsed: mp.sides.map(sd => sd.lapsed.slice()), end: mp.sides.map(sd => subsOnPitch(sd).map(x => ({ p: x.p, slot: x.slot }))),
    fatigue: mp.sides.map(sd => sd.men.map(x => ({ id: x.p.id, f: Math.round(1000*x.f)/1000, cond: subsCond(x) }))), halfTime: mp.ht || [null, null], planned0: mp.planned0 || null, mech: Object.assign({}, mp.MECH), mu0: [mp.M.muH, mp.M.muA], plans: mp.sides.map(sd => sd.plan0), press: mp.sides.map(sd => sd.plan0.r) };
  rec.S.slots = mp.sides.map(sd => (sd.slotLog || []).map(e => [e[0], e[1].map(x => x.slice())])); rec.S.bench = mp.sides.map(sd => sd.bench.map(p => p.id));   // (S-d: for the pictures)
  if (mp.pre) Object.defineProperty(rec, '_pre', { value: mp.pre, enumerable: false, configurable: true, writable: true });
  Object.defineProperty(rec, '_mp', { value: mp, enumerable: false, configurable: true, writable: true });
  mp.rec = rec; return rec; }
// What playMatch applies to the players, for a match settled minute by minute: appearances (and substitute appearances), minutes,
// fitness spent in proportion to the minutes played (a full match costs what it always has), injuries, goals, cards and bans, and
// bans served. Applied once (rec.S.committed).
function subsCommit(state, rec){
  if (!rec || !rec.S || rec.S.committed) return rec; rec.S.committed = true;
  const T = CFG.TACTICS, C = CFG.CARD, mp = rec._mp, key = mp? mp.key : 0, total = rec.S.total;
  [[rec.xiH, 0], [rec.xiA, 1]].forEach(([xi, s]) => { const r = rec.S.press[s];
    for (const x of xi){ const p = x.p, sp = rec.S.spans[p.id], mins = sp[1] - sp[0];
      p.apps++; if (sp[0] > 0) p.subApps = (p.subApps||0) + 1; p.mins = (p.mins||0) + mins;
      const cost = 7 + (r>0? T.PRESS_FIT_HI : r<0? -T.PRESS_FIT_LO : 0); p.fitness = clamp(p.fitness - Math.round(cost*mins/total), 30, 100); } });
  for (const i of rec.S.injuries){ const p = state.players[i.id]; if (p) p.injury = Math.max(p.injury||0, i.weeks); }
  for (const s of rec.scorers) s.p.goals++;
  const bans = [];
  for (const c of rec.cards){ const p = c.p;
    if (c.type==='R'){ p.reds = (p.reds||0)+1; if (c.second){ p.ban = Math.max(p.ban||0, 1); bans.push({ p, n: 1, why: 'two bookings' }); }
      else { const n = C.redBan[0] + Math.floor(subsU(key, SU.BAN, c.min, p.id, 0)*(C.redBan[1] - C.redBan[0] + 1)); p.ban = Math.max(p.ban||0, n); bans.push({ p, n, why: 'sent off' }); } continue; }
    p.yellows = (p.yellows||0)+1; if (rec.cards.some(d => d.p===p && d.type==='R' && d.second)) continue;
    const k = C.yellowBans.indexOf(p.yellows); if (k >= 0){ const n = k + 1; p.ban = Math.max(p.ban||0, n); bans.push({ p, n, why: `${p.yellows} bookings` }); } }
  rec.bans = bans;
  const onPitch = new Set([...rec.xiH, ...rec.xiA].map(x => x.p.id));
  for (const c of [rec.home, rec.away]){ c.matches = (c.matches||0)+1; for (const p of squadOf(state, c)) if (p.ban>0 && !onPitch.has(p.id)) p.ban--; }
  return rec; }
// ---- Computer managers (checkpoint S-b; John, 7 December 2026, 20:40, section 6). See CFG.SUBS.AI. ----
// They use a human's tools (a bench, up to two planned changes, the half-time review) and a human's information: before kick-off
// their own squad and bench; at half-time the half-time view (subsHalfTimeView: the score and the first half's public events, each
// man's condition, knocks, bookings and position) and their own players' ability. Nothing still to come: the second half's numbers
// are drawn only after every decision of the match is made, and these functions are handed nothing that holds them. Not the match
// ratings either (milestone 3: nothing in the engine reads the record to decide anything). Their variety comes from a leaning drawn
// for each club and season, never from the match's own numbers.
function subsAIFor(state, club, opts){ const A = CFG.SUBS.AI; return !!(A.on && club && !isHuman(state, club.id) && !(A.passive && A.passive.has(club.id)) && !(opts && opts.noAI)); }
function subsAILean(state, club){ return 2*subsU(0x5bd1e995, club.id, state.season, 77, 0) - 1; }   // -1 cautious to +1 adventurous
function subsFatigueRate(slot, r, fit0){ const E = CFG.SUBS.FATIGUE; return (E[slot]||E.MID)*(1 + E.PRESS*(r||0))*(1 + E.FIT*Math.max(0, 90 - fit0)/30); }
function subsMf(f){ const E = CFG.SUBS.FATIGUE; return Math.max(E.FLOOR, 1 - E.EFFECT*f); }
function subsBestBench(bench, slot, used){ let b = null, bv = -1; for (const p of bench){ if (used && used.has(p.id)) continue; if ((p.pos==='GK') !== (slot==='GK')) continue; const v = effSkill(p, slot); if (v > bv || (v===bv && b && p.id < b.id)){ b = p; bv = v; } } return b; }
// the planned changes a computer manager sets before kick-off
function subsAIPlan(state, club, xi, bench, opts, plan){
  const A = CFG.SUBS.AI, E = CFG.SUBS.FATIGUE, lean = subsAILean(state, club), r = (plan||{}).r||0, out = [], used = new Set();
  const field = xi.filter(x => x.slot!=='GK');
  // 1. the man most worth relieving when he tires: a like-for-like change once his condition falls below TIRED, from the hour, and
  //    only if the fresh substitute is then worth at least as much as he is (the freshest man is not automatically the better one)
  let best = null;
  for (const x of field){ const fT = Math.max(0, (x.p.fitness - A.TIRED)/E.COND), when = fT/subsFatigueRate(x.slot, r, x.p.fitness); if (when > 88) continue;
    const tired = effSkill(x.p, x.slot)*subsMf(fT), b = subsBestBench(bench, x.slot, used); if (!b) continue; const fresh = effSkill(b, x.slot);
    if (fresh < tired*A.MARGIN) continue; const gain = fresh - tired; if (!best || gain > best.gain || (gain===best.gain && when < best.when)) best = { x, b, gain, when }; }
  if (best){ out.push({ on: best.b.id, off: best.x.p.id, cond: { fitBelow: A.TIRED }, from: 60 }); used.add(best.b.id); }
  // 2. the tactical change: an attacking one if losing (the adventurous earlier), a defensive one if winning (the cautious earlier)
  const minute = (rg, t) => Math.round(rg[0] + t*(rg[1] - rg[0]));
  const att = subsBestBench(bench.filter(p => p.pos==='FWD' || p.pos==='MID'), 'FWD', used), def = subsBestBench(bench.filter(p => p.pos==='DEF' || p.pos==='MID'), 'DEF', used);
  const weakest = slots => { let w = null, wv = Infinity; for (const x of field){ if (!slots.includes(x.slot) || out.some(o => o.off===x.p.id)) continue; const v = effSkill(x.p, x.slot); if (v < wv || (v===wv && w && x.p.id > w.p.id)){ w = x; wv = v; } } return w; };
  const chase = () => { const off = weakest(field.filter(x => x.slot==='DEF').length >= 4? ['DEF'] : ['MID']); if (att && off) out.push({ on: att.id, off: off.p.id, minute: minute(A.CHASE, (1 - lean)/2), cond: 'losing', slot: 'FWD' }); };
  const protect = () => { const off = weakest(['FWD']); if (def && off && field.filter(x => x.slot==='FWD').length >= 2) out.push({ on: def.id, off: off.p.id, minute: minute(A.PROTECT, (1 + lean)/2), cond: 'winning', slot: 'DEF' }); };
  if (lean >= 0){ chase(); if (out.length < 2) protect(); } else { protect(); if (out.length < 2) chase(); }
  return out.slice(0, CFG.SUBS.CHANGES); }
// The computer manager's weighing of plans and shapes at half-time (S-b). Points expected over the second half, from the score now and
// each side's goals expected on the match rules (strengths as the manager can judge them; no luck of the day, which nobody knows).
function subsXPoints(gd, lf, la){ const pois = (l, n) => { let p = Math.exp(-l); for (let i = 1; i <= n; i++) p *= l/i; return p; }; let w = 0, dr = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++){ const p = pois(lf, i)*pois(la, j), f = gd + i - j; if (f > 0) w += p; else if (f === 0) dr += p; } return 3*w + dr; }
function subsAIWeigh(mp, s, v, lean){
  const A = CFG.SUBS.AI, E = CFG.SUBS.FATIGUE, state = mp.state, P = id => state.players[id], gd = v.score[0] - v.score[1];
  const own = v.mine.players.map(x => ({ p: P(x.id), slot: x.slot, f: Math.max(0, (P(x.id).fitness - x.condition)/E.COND) }));
  const avgF = own.filter(x => x.slot!=='GK').reduce((a, x) => a + x.f, 0)/Math.max(1, own.length - 1);
  const opp = v.theirs.onPitch.map(x => ({ p: P(x.id), slot: x.slot, f: x.slot==='GK'? avgF*0.35 : avgF }));
  const oppPlan = { p: 0, r: 0, s: 0, m: 0 };   // (the other side's plan is its own business (decision 6): taken as balanced)
  const cur = v.mine.formation, plan0 = Object.assign({ p: 0, r: 0, s: 0, m: 0 }, v.mine.plan);
  const shapes = [null]; if (gd < 0 && (FORMATIONS[cur]||{}).f < 3) shapes.push('4-3-3'); if (gd > 0 && (FORMATIONS[cur]||{}).d < 5) shapes.push(own.length < 11? '5-3-2' : '5-4-1');
  const value = (shape, plan) => { const assign = shape? subsAssign(own.map(x => ({ p: x.p, slot: x.slot })), shape) : null;
    const list = own.map(x => { const slot = assign? assign[x.p.id] : x.slot; return { p: x.p, slot, mf: subsMf(x.f + subsFatigueRate(slot, plan.r, x.p.fitness)*22.5) }; });
    const olist = opp.map(x => ({ p: x.p, slot: x.slot, mf: subsMf(x.f + subsFatigueRate(x.slot, oppPlan.r, x.p.fitness)*22.5) }));
    const H = s? olist : list, Aw = s? list : olist, M = matchModel(state, mp.home, mp.away, H, Aw, Object.assign({}, mp.opts, { tH: s? oppPlan : plan, tA: s? plan : oppPlan }));
    const muF = s? M.muA : M.muH, muA = s? M.muH : M.muA; return subsXPoints(gd, muF/2, muA/2); };
  const base = value(null, plan0); let best = { xp: base, formation: null, plan: null };
  for (const shape of shapes) for (const m of [-1, 0, 1]) for (const r of [-1, 0, 1]){ const plan = Object.assign({}, plan0, { m, r }), xp = value(shape, plan) + (m > 0? 0.002*lean : 0);
    if (xp > best.xp + A.TACTIC_MARGIN) best = { xp, formation: shape, plan: (m!==plan0.m || r!==plan0.r)? { m, r } : null }; }
  return best; }
// a computer manager's half-time decisions, from the half-time view and his own players' ability
function subsAIHalfTime(mp, s){
  const A = CFG.SUBS.AI, E = CFG.SUBS.FATIGUE, v = subsHalfTimeView(mp, s), state = mp.state, club = mp.sides[s].club, lean = subsAILean(state, club);
  const P = id => state.players[id], men = v.mine.players, gd = v.score[0] - v.score[1], r = (v.mine.plan||{}).r||0;
  const d = { changes: [], planned: null, formation: null, plan: null };
  let left = v.mine.changesLeft; const bench = v.mine.benchLeft.map(b => P(b.id)).filter(Boolean), used = new Set(), off = new Set();
  const worth = x => effSkill(P(x.id), x.slot), fNow = x => Math.max(0, (P(x.id).fitness - x.condition)/E.COND);
  const avgTired = (x, rr) => worth(x)*subsMf(fNow(x) + subsFatigueRate(x.slot, rr, P(x.id).fitness)*22.5);
  const avgFresh = (b, slot, rr) => effSkill(b, slot)*subsMf(subsFatigueRate(slot, rr, b.fitness)*22.5);
  const take = (b, x, slot) => { d.changes.push({ on: b.id, off: x.id, slot: slot || x.slot }); used.add(b.id); off.add(x.id); left--; };
  // the plan and the shape for the second half, weighed: each way of playing it is worked out with the game's own match rules on what
  // the manager can see (his men as tired as they are, the other side's men on the pitch, taken as tired as his own), and the one with
  // the most points expected from the score now is chosen; a change must be worth it (TACTIC_MARGIN) or the team plays on as it is
  if (A.halftimeTactics){ const best = subsAIWeigh(mp, s, v, lean); if (best.formation) d.formation = best.formation; if (best.plan) d.plan = best.plan; }
  const rr = d.plan && d.plan.r!==undefined? d.plan.r : r;
  if (A.halftimeSubs && left > 0){
    let budget = Math.min(left, men.filter(x => x.knock).length >= 2? 2 : 1);                    // one change kept in hand for injuries, as a rule
    // a knock: replaced if a substitute is a fair match for him in his position
    for (const x of men.filter(x => x.knock)){ if (budget <= 0) break; const b = subsBestBench(bench, x.slot, used); if (b && effSkill(b, x.slot) >= A.KNOCK_KEEP*worth(x)){ take(b, x); budget--; } }
    // a booked defender or midfielder, if a substitute is nearly as good
    if (rr > 0 || lean < -0.3) for (const x of men.filter(x => x.booked && (x.slot==='DEF' || x.slot==='MID') && !off.has(x.id))){   /* (a side pressing high, or a cautious manager) */ if (budget <= 0) break; const b = subsBestBench(bench, x.slot, used); if (b && effSkill(b, x.slot) >= A.BOOKED_KEEP*worth(x) && avgFresh(b, x.slot, rr) >= avgTired(x, rr)){ take(b, x); budget--; } }
    // a tired man, only if the fresh man will be worth more over the second half than he will
    let best = null; for (const x of men.filter(x => x.slot!=='GK' && !off.has(x.id) && x.condition < A.TIRED_HT)){ const b = subsBestBench(bench, x.slot, used); if (!b) continue; const gain = avgFresh(b, x.slot, rr) - avgTired(x, rr)*1.03; if (gain > 0 && (!best || gain > best.gain)) best = { x, b, gain }; }
    if (budget > 0 && best) take(best.b, best.x); }
  // the planned changes for the second half, written again from what is now known
  if (A.planned){ const onPitch = men.filter(x => !off.has(x.id)).map(x => ({ p: P(x.id), slot: x.slot })), restBench = bench.filter(b => !used.has(b.id));
    const pl = left > 0? subsAIPlan(state, club, onPitch, restBench, null, Object.assign({}, v.mine.plan, d.plan||{})) : [];
    // a man already tired: his fitness for the plan is his condition now
    for (const q of pl) if (q.cond && q.cond.fitBelow){ const x = men.find(y => y.id===q.off); if (x && x.condition < A.TIRED) delete q.cond, q.minute = 55; }
    if (gd < 0) for (const q of pl) if (q.cond==='losing') q.minute = Math.max(55, q.minute - 8);   // behind at half-time: chase sooner
    d.planned = pl.slice(0, left); }
  return d; }
// one match from start to end with each side's half-time decision (decide(mp, side) or none): what the week calls
function playMatchSubs(state, home, away, opts={}){
  const mp = subsStart(state, home, away, opts);
  // (S-c: both sides decide from the match as it stood at half-time, before either decision is applied, as in the week)
  const ds = [0, 1].map(s => opts.halfTime? opts.halfTime(mp, s) : subsAIFor(state, mp.sides[s].club, opts)? subsAIHalfTime(mp, s) : null);
  ds.forEach((d, s) => { if (d) subsHalfTime(mp, s, d); });
  const rec = subsFinish(mp); subsCommit(state, rec); return rec; }
function playMatchAny(state, home, away, opts={}){ return subsOn(state)? playMatchSubs(state, home, away, opts) : playMatch(state, home, away, opts); }
// Ratings for a match settled minute by minute (and, up to minute `upTo`, for the half-time screen): the milestone 3 method,
// for each man over his own time on the pitch. The side's play while he was on (its chances against what they were worth), what
// it conceded while he was on, the result in proportion to his share of the match, his own goals, assists and cards, a clean
// sheet only if he played CS_MIN and conceded nothing while on. No rating under RATING_MIN minutes (null).
function subsRate(mp, upTo, g, assists){
  const R = CFG.RECORDS.RATING, S = CFG.SUBS, out = {}, exact = {}, first = (a, n) => n<=0? 0 : a[0] + a[1]*(n-1), pre = mp.pre || { e: {}, c: {} };
  const scorers = mp.scorers.filter(s => s.min <= upTo), cards = mp.cards.filter(c => c.min <= upTo);
  const made = {}; (assists||[]).forEach(a => { if (a) made[a] = (made[a]||0)+1; });
  for (const s of [0, 1]){ const sd = mp.sides[s], k = sd.k, gF = g[s], gA = g[1-s], muF = mp.M[s? 'muA' : 'muH'], muA = mp.M[s? 'muH' : 'muA'], full = upTo > 90? upTo : Math.min(upTo, 90);
    const pts = gF>gA? 3 : gF===gA? 1 : 0, result = R.RESULT*(pts - expectedPoints(muF*full/90, muA*full/90));
    const starters = sd.men.filter(x => x.on===0), cond = starters.length? starters.reduce((a, x) => a + (pre.c[x.p.id]||1), 0)/starters.length : 1;
    for (const x of sd.men){ if (x.on >= upTo){ if (x.on===upTo) out[x.p.id] = null; continue; } const id = x.p.id, a = x.on, b = Math.min(x.off===null? upTo : x.off, upTo), mins = b - a; if (mins <= 0){ out[id] = null; continue; }
      let xF = 0, xA = 0, mF = 0, mA = 0; for (let m = a + 1; m <= b; m++){ xF += mp.rates[s][m]||0; xA += mp.rates[1-s][m]||0; const per = m > 90? 0.3/30 : 1/90; mF += muF*per; mA += muA*per; }
      const gAon = scorers.filter(z => z.side!==k && z.min > a && z.min <= b).length, L = R.LINE[x.line] || R.LINE.MID;
      const make = R.MAKE*clamp(Math.log(Math.max(1e-6, xF)/Math.max(1e-6, mF)), -R.CLIP, R.CLIP), hold = R.HOLD*clamp(-Math.log(Math.max(1e-6, xA)/Math.max(1e-6, mA)), -R.CLIP, R.CLIP), keep = clamp(xA - gAon, -R.KEEP_CLIP, R.KEEP_CLIP);
      const goals = scorers.filter(z => z.side===k && z.p===x.p).length, yellows = cards.filter(c => c.p===x.p && c.type==='Y').length, red = cards.some(c => c.p===x.p && c.type==='R');
      let v = R.BASE + (L.base||0) + L.make*make + L.hold*hold + L.keep*keep + result*mins/full;
      v += Math.min(R.GOAL_MAX, first(R.GOAL, goals)) + Math.min(R.ASSIST_MAX, first(R.ASSIST, made[id]||0));
      if (gAon===0 && mins >= Math.min(S.CS_MIN, full)) v += R.CLEAN[x.line]||0;
      v -= R.YELLOW*yellows + (red? R.RED : 0);
      v += clamp(R.CONDITION*((pre.c[id]||1) - cond), -R.CONDITION_CLIP, R.CONDITION_CLIP);
      exact[id] = clamp(v, 1, 10); out[id] = mins >= Math.min(S.RATING_MIN, full)? Math.round(10*exact[id]) : null; } }
  Object.defineProperty(out, 'exact', { value: exact, enumerable: false });
  return out; }

// ---- Stage S, checkpoint S-c: the week in two steps (John, 7 December 2026, 17:22, and 8 December 2026, 15:17) ----
// With the substitution rules on, a round is played in two steps (MATCHDAY-STAGE-S-PLAN.md, section 7):
//   step 1 (subsWeekStart, subsRoundStart): the first half of every match of the round, from numbers that belong to each match;
//     the computer managers' half-time decisions, from what they can see at half-time; the human managers' decisions left
//     pending. Nothing that lasts is touched: no money, statistic, record, fitness, injury or ban.
//   half-time (subsWeekView, subsWeekDecide): each human manager sees his half-time view and seals his decisions. Each side's
//     decision is taken from the match as it stood at the end of the first half, never after the other side's decision.
//   step 2 (subsWeekContinue): the second halves, extra time and shoot-outs, then everything that follows the matches, once,
//     exactly as the week has always done it (weekRound, playEuroWeek, weekClose). A week with a domestic and a European round
//     plays the domestic round's two steps, then the European round's, then closes once.
// Between the steps the round is held in state.weekStep in plain form (subsFreeze), so that the game can be saved and resumed at
// half-time without anything already played being played again; step 2 always works from that form, whether the game was
// saved in between or not. advanceWeek, with the rules on, plays the steps straight through with no human change at half-time.
function subsLegDecide(g1){ return { et: (gH, gA) => (g1[0] + gA)===(g1[1] + gH) && gA===g1[1], pens: (gH, gA) => (g1[0] + gA)===(g1[1] + gH) }; }
// A match part-played, or a week's records, in plain form for the saved game: players, clubs and the game itself by reference,
// everything else as it is, with shared objects and hidden fields kept. Anything that cannot be kept (a function, a player or
// club not in the game) stops it, rather than be lost.
function subsRefs(state){ const P = new Map(), C = new Map(); for (const id in state.players) P.set(state.players[id], id); state.clubs.forEach((c, i) => C.set(c, i)); return { P, C }; }
function subsFreeze(state, root, refs){
  const { P, C } = refs || subsRefs(state);
  const isObj = v => v!==null && typeof v==='object', special = v => v===state || P.has(v) || C.has(v), count = new Map();
  (function scan(v){ if (!isObj(v) || special(v)) return; const n = count.get(v)||0; count.set(v, n + 1); if (n) return;
    if (Array.isArray(v)){ for (let i = 0; i < v.length; i++) if (i in v) scan(v[i]); return; }
    for (const k of Object.getOwnPropertyNames(v)) scan(v[k]); })(root);
  const ids = new Map(); let next = 0;
  const enc = v => {
    if (v===undefined) return { $u: 0 };
    if (typeof v==='number') return Number.isFinite(v)? (Object.is(v, -0)? { $n: '-0' } : v) : { $n: String(v) };
    if (typeof v==='function' || typeof v==='symbol' || typeof v==='bigint') throw new Error('subsFreeze: a ' + typeof v + ' cannot be saved');
    if (!isObj(v)) return v;
    if (v===state) return { $s: 0 };
    if (P.has(v)) return { $p: P.get(v) };
    if (C.has(v)) return { $c: C.get(v) };
    if (ids.has(v)) return { $r: ids.get(v) };
    const shared = count.get(v) > 1, id = shared? next++ : -1; if (shared) ids.set(v, id);
    if (Array.isArray(v)){ const a = []; for (let i = 0; i < v.length; i++) a.push(i in v? enc(v[i]) : { $h: 0 }); return shared? { $id: id, $a: a } : a; }
    const proto = Object.getPrototypeOf(v); if (proto!==Object.prototype && proto!==null) throw new Error('subsFreeze: a ' + ((v.constructor && v.constructor.name) || 'special object') + ' cannot be saved');
    if ('skill' in v && 'pos' in v && 'id' in v) throw new Error('subsFreeze: a player who is not in the game');
    if ('div' in v && 'formation' in v && 'balance' in v) throw new Error('subsFreeze: a club that is not in the game');
    const o = {}; if (shared) o.$id = id; let ne = null;
    for (const k of Object.getOwnPropertyNames(v)){ if (k[0]==='$') throw new Error('subsFreeze: a field named ' + k);
      const dsc = Object.getOwnPropertyDescriptor(v, k); if (dsc.get || dsc.set) throw new Error('subsFreeze: a computed field ' + k);
      if (dsc.enumerable) o[k] = enc(dsc.value); else (ne || (ne = {}))[k] = enc(dsc.value); }
    if (ne) o.$ne = ne;
    return o; };
  return enc(root); }
function subsThaw(state, data){
  const ids = new Map();
  const dec = v => {
    if (v===null || typeof v!=='object') return v;
    if (Array.isArray(v)) return fill([], v);
    if ('$u' in v) return undefined;
    if ('$n' in v) return v.$n==='-0'? -0 : Number(v.$n);
    if ('$s' in v) return state;
    if ('$p' in v){ const p = state.players[v.$p]; if (!p) throw new Error('subsThaw: player ' + v.$p + ' is no longer in the game'); return p; }
    if ('$c' in v){ const c = state.clubs[v.$c]; if (!c) throw new Error('subsThaw: club ' + v.$c + ' is not in the game'); return c; }
    if ('$r' in v){ if (!ids.has(v.$r)) throw new Error('subsThaw: a reference to nothing'); return ids.get(v.$r); }
    if ('$a' in v){ const a = []; ids.set(v.$id, a); return fill(a, v.$a); }
    const o = {}; if ('$id' in v) ids.set(v.$id, o);
    for (const k of Object.keys(v)){ if (k==='$id' || k==='$ne') continue; o[k] = dec(v[k]); }
    if (v.$ne) for (const k of Object.keys(v.$ne)) Object.defineProperty(o, k, { value: dec(v.$ne[k]), enumerable: false, configurable: true, writable: true });
    return o; };
  const fill = (a, src) => { a.length = src.length; for (let i = 0; i < src.length; i++){ const x = src[i]; if (x && typeof x==='object' && !Array.isArray(x) && '$h' in x) continue; a[i] = dec(x); } return a; };
  return dec(data); }
// what a club's manager has set for the match: his bench, planned changes and injury cover (club.subsPlan, set on the Squad
// screen); a computer club, or a manager who has set nothing, has the engine's own choices
function subsWeekOpts(state, fx){
  const o = Object.assign({}, fx.opts);
  for (const [k, c] of [['H', fx.h], ['A', fx.a]]){ const sp = isHuman(state, c.id)? c.subsPlan : null; if (!sp) continue;
    if (Array.isArray(sp.bench) && sp.bench.length) o['bench'+k] = sp.bench.slice();
    if (Array.isArray(sp.planned)) o['planned'+k] = sp.planned.map(x => Object.assign({}, x, x.cond && typeof x.cond==='object'? { cond: Object.assign({}, x.cond) } : {}));
    if (sp.cover) o['cover'+k] = Object.assign({}, sp.cover); }
  return o; }
// a manager's half-time setting (decision 3): 'every' (the default), 'attention' (only when something needs it) or 'never'
function subsHalfTimeSetting(mg){ return mg && (mg.halfTime==='attention' || mg.halfTime==='never')? mg.halfTime : 'every'; }
// something a manager should look at: a knock, a booking, an injury or a man sent off in the first half, a tired man, or a
// planned change that could not be made
function subsNeedsAttention(mp, s){
  const sd = mp.sides[s], v = subsHalfTimeView(mp, s);
  return v.mine.players.some(x => x.knock || x.booked || x.condition < CFG.SUBS.ATTENTION_COND) || mp.injuries.some(i => i.side===sd.k) || mp.cards.some(c => c.side===sd.k && c.type==='R') || sd.lapsed.length > 0; }
function subsFixtureMeta(fx){ return fx.key===undefined? { h: fx.h.id, a: fx.a.id } : fx.final? { key: fx.key, final: true, h: fx.h.id, a: fx.a.id } : { key: fx.key, ti: fx.ti, h: fx.h.id, a: fx.a.id }; }
function subsFixtureOf(state, meta, i){
  const h = state.clubs[meta.h], a = state.clubs[meta.a];
  if (meta.key===undefined) return { i, h, a };
  if (meta.final) return { i, key: meta.key, final: true, h, a };
  const t = state.euro[meta.key].ties[meta.ti]; return { i, key: meta.key, ti: meta.ti, t, A: state.clubs[t.a], B: state.clubs[t.b], h, a }; }
// step 1 of a round
function subsRoundStart(state, fixtures){
  const ws = state.weekStep, refs = subsRefs(state); ws.pending = [];
  ws.matches = fixtures.map((fx, i) => {
    const mp = subsStart(state, fx.h, fx.a, subsWeekOpts(state, fx)), d = [null, null];
    for (const s of [0, 1]){ const club = mp.sides[s].club, mg = managerOf(state, club.id);
      if (mg){ const set = subsHalfTimeSetting(mg); if (set==='every' || (set==='attention' && subsNeedsAttention(mp, s))) ws.pending.push({ i, s, mgr: state.managers.indexOf(mg) }); }
      else if (subsAIFor(state, club, mp.opts)) d[s] = subsFreeze(state, subsAIHalfTime(mp, s), refs); }   // from the match at half-time, before either side's decision
    return { fx: subsFixtureMeta(fx), mp: subsFreeze(state, mp, refs), d }; });
  return ws; }
function subsWeekStart(state){
  if (state.weekStep) return state.weekStep;
  const ctx = weekOpen(state);
  state.weekStep = { season: state.season, week: state.week, keepCur: ctx.keepCur, phase: 'dom', step: 'half', matches: [], pending: [], results: null };
  return subsRoundStart(state, weekFixtures(state, ctx.wk)); }
// what is waiting at half-time: for one manager, or for all
function subsWeekPending(state, mgr){ const ws = state.weekStep; if (!ws || ws.step!=='half') return []; return ws.pending.filter(p => mgr===undefined || p.mgr===mgr); }
// a manager's half-time view of one of his matches: the view of section 6.1 (subsHalfTimeView) and the first half's record
function subsWeekView(state, i, s){
  const ws = state.weekStep, w = ws && ws.matches[i]; if (!w) return null;
  const mp = subsThaw(state, w.mp), v = subsHalfTimeView(mp, s);
  return Object.assign(v, { i, s, phase: ws.phase, home: mp.home.id, away: mp.away.id, side: s===0? 'H' : 'A', comp: mp.opts.comp, knockout: !!mp.opts.knockout, leg: mp.opts.leg||null, leg1: mp.opts.leg1||null, first: mp.first,
    opponent: (s===0? mp.away : mp.home).id }); }
// a manager seals his half-time decisions: [{ i, s, d }] with d = null (keep the team) or { changes, formation, plan, planned }.
// Each is first tried on a copy of the match; if any part would be refused, nothing is sealed and the refusals are returned.
function subsWeekDecide(state, mgr, list){
  const ws = state.weekStep; if (!ws || ws.step!=='half') return { ok: false, why: 'no half-time is waiting' };
  for (const c of list){ if (!ws.pending.some(p => p.i===c.i && p.s===c.s && p.mgr===mgr)) return { ok: false, why: 'that decision is not this manager\'s to make' };
    if (c.d){ const out = subsHalfTime(subsThaw(state, ws.matches[c.i].mp), c.s, c.d); if (out.refused.length) return { ok: false, why: 'a change is not allowed', refused: out.refused }; } }
  for (const c of list){ const d = c.d? JSON.parse(JSON.stringify({ changes: c.d.changes||[], formation: c.d.formation||null, plan: c.d.plan||null, planned: c.d.planned===undefined? null : c.d.planned })) : null;
    ws.matches[c.i].d[c.s] = d? subsFreeze(state, d) : null; ws.pending = ws.pending.filter(p => !(p.i===c.i && p.s===c.s)); }
  return { ok: true, pending: ws.pending.length }; }
// step 2 of the round under way; returns the week's results once the week is closed, or null if another round's half-time
// (Europe) is now waiting. auto: any decision still pending is taken as "keep the team".
function subsWeekContinue(state, auto){
  const ws = state.weekStep; if (!ws || ws.step!=='half') return null;
  if (ws.pending.length){ if (!auto) return null; ws.pending = []; }
  const fixtures = ws.matches.map((w, i) => subsFixtureOf(state, w.fx, i));
  const mps = ws.matches.map(w => subsThaw(state, w.mp));
  ws.matches.forEach((w, i) => { for (const s of [0, 1]){ const d = w.d[s]? subsThaw(state, w.d[s]) : null; if (d) subsHalfTime(mps[i], s, d); } });
  const play = fx => { const rec = subsFinish(mps[fx.i]); subsCommit(state, rec); return rec; };
  const wk = state.schedule[ws.week-1], ctx = { wk, keepCur: ws.keepCur };
  if (ws.phase==='dom'){
    const results = []; weekRound(state, wk, fixtures, play, results);
    const efx = euroFixtures(state);
    if (efx.length){ ws.phase = 'euro'; ws.results = subsFreeze(state, results); subsRoundStart(state, efx); return auto || !ws.pending.length? subsWeekContinue(state, auto) : null; }
    playEuroWeek(state, results, play, []);   // (a European week with nothing left to play, as before)
    delete state.weekStep; return weekClose(state, ctx, results); }
  const results = subsThaw(state, ws.results);
  playEuroWeek(state, results, play, fixtures);
  delete state.weekStep; return weekClose(state, ctx, results); }
// Saved games (section 7.4). Format 5 holds the substitution rules (state.subs) and, at half-time, the week under way
// (state.weekStep). A game is saved in format 5 only when the rules are switched on; with them off it stays format 4, as before.
const SAVE_VERSION_SUBS = 5;
function saveVersion(){ return CFG.SUBS.on? SAVE_VERSION_SUBS : SAVE_VERSION; }
// An earlier save, loaded with the rules on: the rules start at the beginning of its next season, so the rest of the season in hand
// is played exactly as it would have been. Nothing else changes: no result, balance or record, and no number of the game's own luck
// is drawn (the salt comes from the game's own name and season).
function subsMigrate(state, from){
  if (!CFG.SUBS.on || state.subs) return;
  state.subs = { from: state.season + 1, salt: subsMix(subsStr(String(state.gameId)), state.season)>>>0, told: false, upgraded: { format: from, season: state.season, week: state.week } };
  state.subs.rng = subsRngSeed(state); }
// the starting place of a game's own random numbers, where it has none (an upgraded game, or a preview game saved before the S-d
// reload correction): from the game's own name and where it stands, so no number of the game's luck is drawn for it
function subsRngSeed(state){ return subsMix(subsMix(subsStr(String(state.gameId)), state.season), 0x52A1D000 + (state.week|0)) | 0; }
// the season the rules start in an upgraded game: one line of news for every manager
function subsSeasonNews(state){
  if (state.subs.told || state.season < state.subs.from) return;
  newsAll(state, 'From this season two substitutes may be named for every match, with up to two changes, and changes can be made at half-time.', 'info'); state.subs.told = true; }
function subsAdvanceWeek(state){ subsWeekStart(state); return subsWeekContinue(state, true); }

// ---------- Stage D: the officials' record (milestone 4). See CFG.INCIDENTS. ----------
// One event is a short list (incidentRows() reads it back with names on):
//   [ kind      0 an offside, 1 a goal disallowed
//     side      0 the home side was caught or had the goal, 1 the away side
//     minute    1 to 90, or 91 to 120 in extra time
//     player    the id of the man caught offside, or who put the ball in the net
//     how       how the ball was played to him: 0 a through ball, 1 a long ball, 2 a cross, 3 a flick-on, 4 a free kick into the
//               box (a disallowed goal for a foul on the goalkeeper: 2 a cross, 5 a corner)
//     trap      1 when the other side's line stepped up together as the ball was played, else 0
//     reason    a goal disallowed: 0 offside, 1 a foul on the goalkeeper (an offside: 0)
//     keeper    a foul on the goalkeeper: the id of the man in goal fouled, else 0 ]
// The events are in the order of their minutes. A disallowed goal for offside is one of the side's offsides as well. None is a goal,
// a shot, a card, an injury or a statistic: the score, the scorers, the shots and every record of the game are left exactly as they
// were. part: the match (or, with the substitution rules, one part of it) in the shape matchStats and setPieces read; busy: the
// minutes of the record's own events; rnd: the numbers of this match's own.
function incidentsOf(part, busy, rnd){
  const C = CFG.INCIDENTS, out = [], lo = part.spLo || 1, hi = part.spHi || (part.extra? 120 : 90), len = hi - lo + 1;
  const redMin = {}; for (const c of part.cards) if (c.type==='R') redMin[c.p.id] = c.min;
  const onAt = (x, mm) => part.S? (part.S.spans[x.p.id] && part.S.spans[x.p.id][0] < mm && part.S.spans[x.p.id][1] >= mm) : !(redMin[x.p.id]!==undefined && redMin[x.p.id] <= mm);
  const taken = new Set(); for (const mm of busy) for (let d = -C.CLEAR; d <= C.CLEAR; d++) taken.add(mm + d);
  for (const mm of [1, 45, 46, 90, 91, hi]) taken.add(mm);
  const freeMinute = () => { for (let k = 0; k < 12; k++){ const mm = lo + Math.floor(rnd()*len); if (!taken.has(mm)){ for (let d = -C.CLEAR; d <= C.CLEAR; d++) taken.add(mm + d); return mm; } } return 0; };
  const pickBy = (men, W) => { const w = men.map(x => W[x.slot]||0), t0 = w.reduce((a, b) => a + b, 0); if (!(t0 > 0)) return null; let t = rnd()*t0; for (let i = 0; i < men.length; i++){ t -= w[i]; if (t <= 0) return men[i]; } return men[men.length-1]; };
  const kindOf = plan => { const K = C.KINDS, w = { through: K.through, long: K.long + C.LONG_DIRECT*(plan.p||0), cross: K.cross, flick: K.flick, freekick: K.freekick }, keys = ['through', 'long', 'cross', 'flick', 'freekick'];
    const t0 = keys.reduce((a, k) => a + Math.max(0, w[k]), 0); let t = rnd()*t0; for (let i = 0; i < keys.length; i++){ t -= Math.max(0, w[keys[i]]); if (t <= 0) return i; } return 0; };
  [0, 1].forEach(s => { const xi = s? part.xiA : part.xiH, them = s? part.xiH : part.xiA, own = (s? part.tA : part.tH) || BALANCED, opp = (s? part.tH : part.tA) || BALANCED, xg = s? part.xgA : part.xgH;
    // the goals disallowed: at the side's chances on the day, a goal's share of them
    const dg = poissonFrom(rnd, C.DISALLOWED*Math.sqrt(Math.max(0.05, (xg||0)*90/len)/1.25)*len/90);
    for (let n = 0; n < dg; n++){ const mm = freeMinute(); if (!mm) continue; const men = xi.filter(x => onAt(x, mm) && x.slot!=='GK'), who = pickBy(men, C.DG_BY); if (!who) continue;
      const keeperOf = them.filter(x => onAt(x, mm)).find(x => x.slot==='GK'); let reason = rnd() < C.FOUL_GK && keeperOf? 1 : 0;
      const how = reason? (rnd() < 0.6? 5 : 2) : kindOf(own), trap = !reason && rnd() < C.TRAP + C.TRAP_HIGH*Math.max(0, opp.r||0)? 1 : 0;
      out.push([1, s, mm, who.p.id, how, trap, reason, reason? keeperOf.p.id : 0]); }
    // the offsides: so many a match, leaning on the other side's line and this side's own play
    const lam = C.OFFSIDE*Math.max(0.2, 1 + (opp.r > 0? C.HIGH*opp.r : C.LOW*(-(opp.r||0))) + C.DIRECT*(own.p||0) + C.ATTACK*(own.m||0))*len/90;
    const n0 = poissonFrom(rnd, lam) - out.filter(e => e[1]===s && e[0]===1 && e[6]===0).length;   // (a goal disallowed for offside is one of them)
    for (let n = 0; n < n0; n++){ const mm = freeMinute(); if (!mm) continue; const who = pickBy(xi.filter(x => onAt(x, mm)), C.BY); if (!who) continue;
      out.push([0, s, mm, who.p.id, kindOf(own), rnd() < C.TRAP + C.TRAP_HIGH*Math.max(0, opp.r||0)? 1 : 0, 0, 0]); } });
  return out.sort((a, b) => a[2]-b[2] || a[1]-b[1]); }
// the minutes of a match's own events, for incidentsOf: its goals, cards and set pieces, and with the substitution rules its changes
function incidentBusy(part, sp, extra){ const out = part.scorers.map(k => k.min).concat(part.cards.map(c => c.min), (sp||[]).map(e => e[2]), extra || []); return out; }
// the record's incidents read back for the screens: names, sides and words
function incidentRows(state, m, rec){
  const os = (rec && rec.os) || (m && m.stats && m.stats.os) || [], name = id => (state.players[id] || {}).name || '';
  const HOW = ['a through ball', 'a long ball', 'a cross', 'a flick-on', 'a free kick', 'a corner'];
  return os.map(e => ({ kind: e[0]? 'disallowed' : 'offside', side: e[1]? 'A' : 'H', minute: e[2], playerId: e[3], player: name(e[3]), how: HOW[e[4]] || '', trap: !!e[5], reason: e[0]? (e[6]? 'foul' : 'offside') : null, keeperId: e[7]||0, keeper: e[7]? name(e[7]) : '' })); }
// offsides a side, from the record (a disallowed goal for offside counted, as it was given offside)
function offsidesOf(os){ const n = [0, 0]; for (const e of os || []) if (e[0]===0 || e[6]===0) n[e[1]]++; return n; }
// ---------- Stage D, D-b: the referee, his linesmen, the appeals and the confrontations (milestone 4). See CFG.DRAMA. ----------
// One event is a short list (dramaRows() reads it back with names on):
//   [ kind      0 a penalty appeal turned down, 1 a penalty given after the referee asked his linesman, 2 a red card shown after the
//               linesman saw the offence behind the referee's back, 3 a goal after the referee asked his linesman (it stood, or it was
//               disallowed for offside), 4 a confrontation before a red card
//     side      0 the home side, 1 the away side: the side that appealed (0), was given the penalty (1), had the man sent off (2, 4),
//               or put the ball in the net (3)
//     minute    the minute (for 1 to 4 the minute of the official decision it comes before)
//     a         0: the man who went down; 1: the penalty's taker; 2, 4: the man sent off; 3: the man who put the ball in the net
//     b         0: the man who challenged him; 1: the man fouled; 2: the man struck; 3: 0 the goal stood, 1 it was disallowed;
//               4: the man who squared up to him
//     c         0: 1 when the referee asked his linesman before turning it down; 2, 4: 1 for a second yellow card; else 0 ]
// In the order of their minutes. None is a goal, a penalty, a card, a shot, an injury or a statistic: every record of the game is
// left exactly as it was. A red card for a set piece's foul (shown with the penalty or free kick) has neither a consultation nor a
// confrontation, and a penalty given with a card has no consultation: the pictures show those as they were.
function dramaOf(part, sp, os, busy, rnd){
  const C = CFG.DRAMA, out = [], lo = part.spLo || 1, hi = part.spHi || (part.extra? 120 : 90), len = hi - lo + 1, within = v => v >= lo && v <= hi;
  const redMin = {}; for (const c of part.cards) if (c.type==='R') redMin[c.p.id] = c.min;
  const onAt = (x, mm) => part.S? (part.S.spans[x.p.id] && part.S.spans[x.p.id][0] < mm && part.S.spans[x.p.id][1] >= mm) : !(redMin[x.p.id]!==undefined && redMin[x.p.id] <= mm);
  const taken = new Set(); for (const mm of busy) for (let d = -CFG.INCIDENTS.CLEAR; d <= CFG.INCIDENTS.CLEAR; d++) taken.add(mm + d);
  for (const mm of [1, 45, 46, 90, 91, hi]) taken.add(mm);
  const freeMinute = () => { for (let k = 0; k < 12; k++){ const mm = lo + Math.floor(rnd()*len); if (!taken.has(mm)){ for (let d = -1; d <= 1; d++) taken.add(mm + d); return mm; } } return 0; };
  const pickBy = (men, W) => { const w = men.map(x => W[x.slot]||0), t0 = w.reduce((a, b) => a + b, 0); if (!(t0 > 0)) return null; let t = rnd()*t0; for (let i = 0; i < men.length; i++){ t -= w[i]; if (t <= 0) return men[i]; } return men[men.length-1]; };
  const xiOf = s => s? part.xiA : part.xiH, sideOf = k => k==='H'? 0 : 1;
  const ownSp = (sp || []).filter(e => within(e[2])), tiedCard = new Set(ownSp.filter(e => e[9] >= 0).map(e => e[9])), spGoal = new Set(ownSp.filter(e => e[5] >= 0).map(e => e[5]));
  // 1. penalty appeals turned down: in minutes of their own, by men on the pitch then (never a goalkeeper)
  [0, 1].forEach(s => { const n = poissonFrom(rnd, C.APPEAL*len/90);
    for (let i = 0; i < n; i++){ const mm = freeMinute(); if (!mm) continue; const who = pickBy(xiOf(s).filter(x => onAt(x, mm)), C.APPEAL_BY), def = pickBy(xiOf(1 - s).filter(x => onAt(x, mm)), C.APPEAL_DEF);
      const asked = rnd() < C.APPEAL_CONSULT? 1 : 0; if (who && def) out.push([0, s, mm, who.p.id, def.p.id, asked]); } });
  // 2. the record's penalties (no card for the foul): some given after the referee asked his linesman
  for (const e of ownSp) if (e[0]===1 && !(e[9] >= 0) && rnd() < C.PEN_CONSULT) out.push([1, e[1], e[2], e[3], e[7]||0, 0]);
  // 3. the record's red cards (not a set piece's): some seen by the linesman behind the referee's back; of the rest, a confrontation before many
  part.cards.forEach((c, j) => { if (c.type!=='R' || tiedCard.has((part.cards0||0) + j)) return; const s = sideOf(c.side), u = rnd();
    const second = (c.second || (part.allCards || part.cards).some(d => d.p===c.p && d.type==='Y' && d.min <= c.min))? 1 : 0, own = xiOf(s).find(x => x.p===c.p), other = pickBy(xiOf(1 - s).filter(x => onAt(x, c.min)), C.SQUARE_BY[(own && own.slot) || 'MID']);
    if (!other) return; if (u < C.RED_CONSULT) out.push([2, s, c.min, c.p.id, other.p.id, second]);
    else if (rnd() < (second? C.CONFRONT_SECOND : C.CONFRONT)) out.push([4, s, c.min, c.p.id, other.p.id, second]); });
  // 4. the record's goals (not a penalty or a free kick): now and then confirmed after the defenders protest and he asks his linesman
  part.scorers.forEach((k, j) => { if (spGoal.has((part.goals0||0) + j)) return; if (rnd() < C.GOAL_CONSULT && !(k.min >= hi - 1 || k.min===44 || k.min===45 || k.min===89 || k.min===90)) out.push([3, sideOf(k.side), k.min, k.p.id, 0, 0]); });
  // 5. the record's goals disallowed for offside: some given after he asks his linesman
  for (const e of os || []) if (e[0]===1 && e[6]===0 && within(e[2]) && rnd() < C.DG_CONSULT) out.push([3, e[1], e[2], e[3], 1, 0]);
  return out.sort((a, b) => a[2]-b[2] || a[0]-b[0] || a[1]-b[1]); }
// the minutes dramaOf keeps clear: those of the record's own events, and the offsides' and goals disallowed
function dramaBusy(part, sp, os, extra){ return incidentBusy(part, sp, extra).concat((os || []).map(e => e[2])); }
// Stage D, D-b: one part's appeals, consultations and confrontations, with the rules on: from that part's own record and its own numbers
function subsPartDrama(mp, part, rec, sp, os){ const P = Object.assign(subsPart(mp, part, rec), { allCards: (rec || mp).cards }), lo = P.spLo, hi = P.spHi, within = v => v >= lo && v <= hi, own = (sp||[]).filter(e => within(e[2])), oos = (os||[]).filter(e => within(e[2]));
  const extra = []; for (const sd of mp.sides) for (const c of sd.changes) if (within(c.min)) extra.push(c.min); for (const i of mp.injuries) if (within(i.min)) extra.push(i.min);
  return dramaOf(P, own, oos, dramaBusy(P, own, oos, extra), mulberry32(subsMix(mp.key, part===1? 0x0D8A1B01 : 0x0D8A2B02)>>>0)); }
// the record's appeals, consultations and confrontations read back for the screens
function dramaRows(state, m, rec){
  const dr = (rec && rec.dr) || (m && m.stats && m.stats.dr) || [], name = id => (state.players[id] || {}).name || '';
  const KIND = ['appeal', 'penalty', 'red', 'goal', 'confrontation'];
  return dr.map(e => ({ kind: KIND[e[0]], side: e[1]? 'A' : 'H', minute: e[2], playerId: e[3], player: name(e[3]), otherId: e[4], other: e[0]===3? '' : name(e[4]),
    consulted: e[0]===0? !!e[5] : e[0]===1 || e[0]===2 || e[0]===3, stood: e[0]===3? !e[4] : null, second: (e[0]===2 || e[0]===4)? !!e[5] : null })); }
// ---------- Match statistics, ratings and records (milestone 3, stage 1). See CFG.RECORDS. ----------
// what the record needs from before the match: what each side's play was worth before luck, and each starter's effective skill
// and condition (the share of his own skill he brought: fitness, morale and whether he knew the position)
function matchPre(M, xiH, xiA){ const e = {}, c = {}; for (const x of [...xiH, ...xiA]){ const v = effSkill(x.p, x.slot); e[x.p.id] = v; c[x.p.id] = x.p.skill>0? v/x.p.skill : 1; } return { muH: M.muH, muA: M.muA, e, c }; }
// a seed for the match's own source of luck, from what is already settled about it: who played whom and when, the score, the
// chances, and who scored in which minute. The same match always gives the same statistics; the game's own luck is not touched.
function matchSeed(state, m){
  let h = 0x811C9DC5; const mix = v => { h ^= (v|0); h = Math.imul(h, 0x01000193); h ^= h>>>13; };
  mix(state.season); mix(state.week); mix(m.home.id); mix(m.away.id); mix(m.gH); mix(m.gA); mix(Math.round(m.xgH*10000)); mix(Math.round(m.xgA*10000)); mix(m.att||0);
  for (const s of m.scorers){ mix(s.p.id); mix(s.min); } for (const c of m.cards){ mix(c.p.id); mix(c.min); }
  return h>>>0; }
function poissonFrom(rnd, lambda){ const L = Math.exp(-lambda); let k = 0, p = 1; do { k++; p *= rnd(); } while (p>L); return k-1; }
// the chance of a win, a draw and a loss for a side whose play is worth f goals against one whose play is worth a (goals up to 10)
function expectedPoints(f, a){ const P = l => { const o = [Math.exp(-l)]; for (let k=1;k<=10;k++) o.push(o[k-1]*l/k); return o; }, pf = P(f), pa = P(a); let w = 0, d = 0;
  for (let i=0;i<=10;i++) for (let j=0;j<=10;j++){ const q = pf[i]*pa[j]; if (i>j) w += q; else if (i===j) d += q; } return 3*w + d; }
// The rating of every starter, from 1 to 10 to one decimal place. No random number: the same match always rates the same.
//   make    the chances his side made against what its play was worth before luck   (the simulation's own figures)
//   hold    the chances the other side was held to against what its play was worth  (the simulation's own)
//   keep    goals conceded against the worth of the chances faced: the goalkeeper's day (the simulation's own)
//   result  the points taken against the points expected of this side in this match  (the simulation's own)
//   goals, bookings, dismissals, a clean sheet                                       (the simulation's own events)
//   assists                                                                          (supplementary: see CFG.RECORDS)
//   condition  the share of his own skill he brought, beside the rest of his eleven: tired legs, low spirits, a strange position
// His skill itself is not in it: a rating says how the day went, not how good he is.
function rateMatch(m, pre, assists){
  const R = CFG.RECORDS.RATING, out = {}, exact = {}, first = (a, n) => n<=0? 0 : a[0] + a[1]*(n-1);
  const redMin = {}, booked = {}, scored = {}, made = {}; for (const c of m.cards){ if (c.type==='R') redMin[c.p.id] = c.min; else if (c.type==='Y') booked[c.p.id] = (booked[c.p.id]||0)+1; }
  for (const k of m.scorers) scored[k.side+k.p.id] = (scored[k.side+k.p.id]||0)+1; for (const a of assists) if (a) made[a] = (made[a]||0)+1;
  for (const side of ['H','A']){ const xi = side==='H'? m.xiH : m.xiA, gF = side==='H'? m.gH : m.gA, gA = side==='H'? m.gA : m.gH, xF = side==='H'? m.xgH : m.xgA, xA = side==='H'? m.xgA : m.xgH, muF = side==='H'? pre.muH : pre.muA, muA = side==='H'? pre.muA : pre.muH;
    const make = R.MAKE*clamp(Math.log(xF/muF), -R.CLIP, R.CLIP), hold = R.HOLD*clamp(-Math.log(xA/muA), -R.CLIP, R.CLIP), keep = clamp(xA-gA, -R.KEEP_CLIP, R.KEEP_CLIP);
    const pts = gF>gA? 3 : gF===gA? 1 : 0, result = R.RESULT*(pts - expectedPoints(muF, muA));
    const cond = xi.length? xi.reduce((a, x) => a + (pre.c[x.p.id]||1), 0)/xi.length : 1;
    for (const x of xi){ const id = x.p.id, L = R.LINE[x.slot] || R.LINE.MID;
      const goals = scored[side+id]||0, assisted = made[id]||0, yellows = booked[id]||0, red = redMin[id]!==undefined;
      let v = R.BASE + (L.base||0) + L.make*make + L.hold*hold + L.keep*keep + result;
      v += Math.min(R.GOAL_MAX, first(R.GOAL, goals)) + Math.min(R.ASSIST_MAX, first(R.ASSIST, assisted));
      if (gA===0) v += R.CLEAN[x.slot]||0;
      v -= R.YELLOW*yellows + (red? R.RED : 0);
      v += clamp(R.CONDITION*((pre.c[id]||1) - cond), -R.CONDITION_CLIP, R.CONDITION_CLIP);
      exact[id] = clamp(v, 1, 10); out[id] = Math.round(10*exact[id]); } }   // kept in tenths, as a whole number
  Object.defineProperty(out, 'exact', { value: exact, enumerable: false });   // before rounding: only to settle who was best when two round to the same tenth
  return out; }
// The record of one match, made once when the week's matches are settled. Returns it (and leaves it on the match as m.stats).
//   mu   what each side's play was worth before luck [home, away]      sh, so   shots and shots on target [home, away]
//   as   for each goal in m.scorers, in order: the id of the player who made it, or 0 for none
//   r    one row a starter, the home eleven first (nh of them): [id, line (0 GK, 1 DEF, 2 MID, 3 FWD), rating in tenths, shots,
//        shots on target]. statRows() reads them back with names on.      motm   the player of the match
// Kept short on purpose: a manager's own matches are stored for the season in his saved game.
function matchStats(state, m){
  const C = CFG.RECORDS; if (!C.on || !m || !m._pre || m.stats) return m? m.stats || null : null;
  const pre = m._pre, rnd = mulberry32(matchSeed(state, m)), S = C.SHOTS, A = C.ASSIST, extra = m.extra? 1+S.EXTRA : 1;
  const redMin = {}; for (const c of m.cards) if (c.type==='R') redMin[c.p.id] = c.min;
  const shots = {}, target = {}, team = { sh: [0, 0], so: [0, 0] }, as = [];
  // (Stage S, S-d: with the rules on, the first half's shots, assists and set pieces were settled at half-time; the rest are made for the
  // rest of the match, and the two put together. See subsSplitStats.)
  const split = (m.S && m.S.first && m.S.first.st && m._mp)? subsSplitStats(state, m, pre) : null;
  if (split){ Object.assign(shots, split.sh); Object.assign(target, split.so); team.sh = split.team.sh; team.so = split.team.so; as.push(...split.as); }
  else {
  const W = plan => { const T = CFG.TACTICS, s = plan? plan.s : 0; return { FWD: 5*(1-T.SHOOT_FWD*s), MID: 2.5*(1+T.SHOOT_MID*s), DEF: 0.7, GK: 0.02 }; };   // who shoots: the weights that decide who scores
  const pick = (xi, weight) => { const w = xi.map(x => Math.max(0, weight(x))); let t = rnd()*w.reduce((a, b) => a + b, 0); for (let i=0;i<xi.length;i++){ t -= w[i]; if (t<=0) return xi[i]; } return xi[xi.length-1]; };
  ['H','A'].forEach((side, i) => { const xi = side==='H'? m.xiH : m.xiA, g = side==='H'? m.gH : m.gA, xg = side==='H'? m.xgH : m.xgA, plan = (side==='H'? m.tH : m.tA) || BALANCED, w = W(plan);
    for (const x of xi){ shots[x.p.id] = 0; target[x.p.id] = 0; }
    for (const k of m.scorers) if (k.side===side && shots[k.p.id]!==undefined){ shots[k.p.id]++; target[k.p.id]++; }   // every goal is a shot on target, and its scorer's
    const worth = xg<=S.KNEE? xg : S.KNEE + S.OVER*(xg-S.KNEE);
    const others = poissonFrom(rnd, Math.max(0.5, ((S.BASE + S.PER_XG*worth)*(1+S.STYLE*plan.s) - Math.min(xg, S.BASE + S.PER_XG*worth - 1))*extra)), pT = S.TARGET*(1-S.TARGET_STYLE*plan.s);
    const share = x => m.S? (m.S.spans[x.p.id][1] - m.S.spans[x.p.id][0])/m.S.total : redMin[x.p.id]!==undefined? redMin[x.p.id]/90 : 1;   // (Stage S: each man for his own minutes on the pitch)
    const wt = xi.map(x => Math.max(0, pre.e[x.p.id]*w[x.slot]*share(x))), all = wt.reduce((a, b) => a + b, 0);   // who shoots: a player sent off only for the minutes he was on
    let on = 0; for (let n=0;n<others;n++){ let t = rnd()*all, i = 0; while (i<xi.length-1 && (t -= wt[i])>0) i++; const id = xi[i].p.id, hit = rnd()<pT; shots[id]++; if (hit){ target[id]++; on++; } }
    team.sh[i] = g + others; team.so[i] = g + on; });
  for (const k of m.scorers){ const xi = k.side==='H'? m.xiH : m.xiA, plan = (k.side==='H'? m.tH : m.tA) || BALANCED;
    const mates = xi.filter(x => x.p!==k.p && (m.S? m.S.spans[x.p.id][0] < k.min && m.S.spans[x.p.id][1] >= k.min : !(redMin[x.p.id]!==undefined && redMin[x.p.id]<k.min)));   // on the pitch when it was scored, and not the scorer
    const none = rnd()<A.NONE; if (none || !mates.length){ as.push(0); continue; }
    as.push(pick(mates, x => Math.pow(pre.e[x.p.id], A.POWER)*A.W[x.slot]*(x.slot==='DEF'? 1+A.DIRECT_DEF*plan.p : x.slot==='GK'? 1+A.DIRECT_GK*plan.p : 1)).p.id); }
  }
  const rating = m.S && m._mp? subsRate(m._mp, m.S.total, [m.gH, m.gA], as) : rateMatch(m, pre, as), rows = [];   // (Stage S: each man over his own minutes; none under CFG.SUBS.RATING_MIN)
  for (const side of ['H','A']) for (const x of (side==='H'? m.xiH : m.xiA)) rows.push([x.p.id, Math.max(0, LINES.indexOf(x.slot)), rating[x.p.id], shots[x.p.id], target[x.p.id]]);
  const scored = {}, made = {}; for (const k of m.scorers) scored[k.p.id] = (scored[k.p.id]||0)+1; for (const a of as) if (a) made[a] = (made[a]||0)+1;
  const nh = m.xiH.length, goalsOf = id => scored[id]||0, madeOf = id => made[id]||0, won = i => (i<nh? m.gH>m.gA : m.gA>m.gH)? 1 : 0;
  let bi = -1; const better = (a, b) => rows[a][2]-rows[b][2] || rating.exact[rows[a][0]]-rating.exact[rows[b][0]] || won(a)-won(b) || rows[b][0]-rows[a][0];
  for (let i=0;i<rows.length;i++) if (rows[i][2]!==null && (bi<0 || better(i, bi)>0)) bi = i; const best = bi<0? null : rows[bi];   // the best rating; if two round to the same tenth, the better before rounding, then the winning side
  const r2 = v => Math.round(100*v)/100;
  m.stats = { mu: [r2(pre.muH), r2(pre.muA)], sh: team.sh, so: team.so, as, nh, r: rows, motm: best? best[0] : 0 };
  if (m.S){ m.stats.on = rows.map(r => m.S.spans[r[0]].slice()); m.stats.tcs = [m.gA===0? 1 : 0, m.gH===0? 1 : 0]; }   // (Stage S: each man's minutes on and off; the team clean sheets, apart from the individual ones)
  // penalties, direct free kicks and the shoot-out: noted last, from a source of their own, after everything above is settled (see CFG.RECORDS.SETPIECE)
  if (C.SETPIECE && C.SETPIECE.on){ const rsp = mulberry32((matchSeed(state, m) ^ 0x5E7B1ECE)>>>0); m.stats.sp = split? split.sp : setPieces(m, pre, shots, target, as, team, rsp); const pk = shootOut(m, pre, rsp); if (pk) m.stats.pk = pk; }
  // Stage D: the offsides and disallowed goals, from numbers of their own, after everything above is settled (see CFG.INCIDENTS)
  if (CFG.INCIDENTS.on) m.stats.os = (m.S && m._mp)? ((m.S.first && m.S.first.inc) || subsPartIncidents(m._mp, 1, null, m.stats.sp)).concat(subsPartIncidents(m._mp, 2, m, m.stats.sp))
    : incidentsOf(m, incidentBusy(m, m.stats.sp), mulberry32((matchSeed(state, m) ^ 0x0FF51DE5)>>>0));
  // Stage D, D-b: the appeals, consultations and confrontations, from numbers of their own, after the offsides (see CFG.DRAMA)
  if (CFG.INCIDENTS.on && CFG.DRAMA.on){ const os = m.stats.os || [], sp = m.stats.sp || []; m.stats.dr = (m.S && m._mp)? ((m.S.first && m.S.first.dr) || subsPartDrama(m._mp, 1, null, sp, os)).concat(subsPartDrama(m._mp, 2, m, sp, os))
    : dramaOf(m, sp, os, dramaBusy(m, sp, os), mulberry32((matchSeed(state, m) ^ 0x0D8A1B01)>>>0)); }
  // each first-team player's season (clubs of the four divisions only)
  rows.forEach((row, i) => { const p = state.players[row[0]], club = p && state.clubs[p.club]; if (!p || !club || !(club.div>=1)) return;
    const P = perfOf(state, p), gA = i<nh? m.gA : m.gH;
    if (row[2]!==null){ P[PF.N]++; P[PF.T] += row[2]; if (row[2]>P[PF.BEST]) P[PF.BEST] = row[2]; P[PF.FORM].push(row[2]); while (P[PF.FORM].length>C.FORM) P[PF.FORM].shift(); }   // (Stage S: a man too short a time on to rate keeps everything else)
    P[PF.G] += goalsOf(p.id); P[PF.A] += madeOf(p.id); P[PF.SH] += row[3]; P[PF.SO] += row[4]; if (m.stats.motm===p.id) P[PF.MOTM]++;
    if (m.S){ const sp = m.S.spans[p.id], side = i<nh? 'H' : 'A'; if (row[1]<=1 && sp[1] - sp[0] >= Math.min(CFG.SUBS.CS_MIN, m.S.total) && !m.scorers.some(k => k.side!==side && k.min > sp[0] && k.min <= sp[1])) P[PF.CS]++; }   // an individual clean sheet: 60 minutes, nothing conceded while on
    else if (gA===0 && row[1]<=1) P[PF.CS]++; });
  return m.stats; }
// ---------- Penalties, direct free kicks and the shoot-out (milestone 4, stage B1). See CFG.RECORDS.SETPIECE. ----------
// One event is a short list (setPieceRows() reads it back with names on):
//   [ kind      1 a penalty, 2 a direct free kick at goal
//     side      0 the home side took it, 1 the away side
//     minute    1 to 90, or 91 to 120 in extra time
//     taker     the id of the player who took it (for a goal, the official scorer)
//     outcome   0 a goal, 1 saved, 2 off the post or bar, 3 wide or over, 4 into the wall (a free kick only)
//     goal      which of the match's goals it is (its place in the list of scorers), or -1 when it was not scored
//     why       0 a foul, 1 handball, 2 the goalkeeper brought his man down (a penalty only)
//     fouled    the id of the player fouled (0 for handball)
//     fouler    the id of the player who gave it away
//     card      which of the match's cards was shown for it (its place in the list of cards), or -1 when none was
//     x, y      where it was given, in whole metres from the middle of the goal attacked: x out from the goal line, y across
//               (minus to the taker's left). A penalty's is inside the area; a free kick's is outside it.
//     aim       where the kick went, as the taker sees it. A goal or a save: 0 low left, 1 low middle, 2 low right, 3 high left,
//               4 high middle, 5 high right. The woodwork: 0 the left post, 1 the bar, 2 the right post. Wide or over: 0 wide
//               left, 1 over, 2 wide right. The wall: 1.
//     dive      what the goalkeeper did, as the taker sees it: 0 went left, 1 stayed, 2 went right
//     how       a free kick only: 1 curled, 2 up and over the wall and down, 3 driven ]
// The events are in the order of their minutes. No random number of the game's own, or of the shots' and assists', is drawn.
function setPieces(m, pre, shots, target, as, team, rnd){
  const C = CFG.RECORDS.SETPIECE, out = [];
  const xiOf = s => s? m.xiA : m.xiH, sideOf = c => c==='H'? 0 : 1;
  const redMin = {}; for (const c of m.cards) if (c.type==='R') redMin[c.p.id] = c.min;
  const on = (x, min) => m.S? m.S.spans[x.p.id][0] < min && m.S.spans[x.p.id][1] >= min && redMin[x.p.id]!==min : redMin[x.p.id]===undefined || redMin[x.p.id] > min;   // on the pitch for the whole of that minute (Stage S: within his own time on it)
  const goalAt = {}, cardAt = {}, scored = {}; for (const k of m.scorers){ goalAt[k.min] = (goalAt[k.min]||0)+1; scored[k.p.id] = (scored[k.p.id]||0)+1; } for (const c of m.cards) cardAt[c.min] = (cardAt[c.min]||0)+1;
  let pens = 0; const usedCard = new Set(), held = new Set(), usedOn = {}, usedOff = {};                    // cards already tied to one; minutes one is in; shots already said to be one
  const pick = (list, w) => { const ws = list.map(w); let t = rnd()*ws.reduce((a, b) => a + b, 0); for (let i=0;i<list.length;i++){ t -= ws[i]; if (t<=0) return list[i]; } return list[list.length-1]; };
  const among = shares => { let t = rnd(), i = 0; while (i<shares.length-1 && (t -= shares[i])>0) i++; return i; };
  const best = (xi, min, W) => { let b = null, bv = 0; for (const x of xi){ if (!on(x, min)) continue; const v = (pre.e[x.p.id]||0)*(W[x.slot]||0); if (v>bv || (v===bv && b && v>0 && x.p.id<b.p.id)){ b = x; bv = v; } } return b; };   // the side's own taker
  const free = (min, own) => !held.has(min-1) && !held.has(min) && !held.has(min+1) && (goalAt[min]||0)===(own? 1 : 0) && !goalAt[min-1];   // room for one in that minute: no other of these beside it, no other goal in it or in the minute before
  // where it went and what the goalkeeper did
  const kick = (kind, o) => { let col, high = 0, dive, how = 0;
    if (kind===2) how = 1 + among([0.5, 0.3, 0.2]);
    if (o===0){ col = among(kind===1? [0.4, 0.2, 0.4] : [0.45, 0.1, 0.45]); high = rnd()<(kind===1? 0.35 : 0.6)? 1 : 0;
      dive = kind===1? (rnd()<0.72? (col===1? (rnd()<0.5? 0 : 2) : (rnd()<0.75? 2-col : 1)) : col) : (rnd()<0.6? col : 1); }
    else if (o===1){ col = among([0.42, 0.16, 0.42]); high = rnd()<0.25? 1 : 0; dive = col; }
    else if (o===2){ col = among([0.35, 0.3, 0.35]); dive = among([0.4, 0.2, 0.4]); }
    else if (o===3){ col = among([0.3, 0.4, 0.3]); dive = among([0.4, 0.2, 0.4]); }
    else { col = 1; dive = 1; if (how===2) how = 1; }
    return [o<=1? col + 3*high : col, dive, how]; };
  // one event, with who gave it away, who was fouled and where
  const make = (kind, s, min, taker, o, goal, card) => { const xi = xiOf(s), opp = xiOf(1-s);
    let fouler = card>=0? opp.find(x => x.p===m.cards[card].p) || null : null; const hand = rnd()<(kind===1? C.HANDBALL_PEN : C.HANDBALL_FK);
    if (!fouler){ const W = kind===1? C.FOUL_PEN : C.FOUL_FK; let pool = opp.filter(x => on(x, min) && (W[x.slot]||0)>0 && !(hand && x.slot==='GK')); if (!pool.length) pool = opp.filter(x => on(x, min) && !(kind===2 && x.slot==='GK')); if (!pool.length) return null; fouler = pick(pool, x => W[x.slot]||0.1); }
    const why = hand && fouler.slot!=='GK'? 1 : kind===1 && fouler.slot==='GK'? 2 : 0;
    let fouled = 0; if (why!==1){ const pool = xi.filter(x => on(x, min) && (C.FOULED[x.slot]||0)>0); fouled = pool.length? pick(pool, x => C.FOULED[x.slot]).p.id : taker.p.id; }
    let x, y; if (kind===1){ x = 2 + Math.floor(rnd()*14); y = Math.round((rnd()+rnd()-1)*17); }            // inside the area: 2 to 15 metres out, within 17 of the middle (the area is 16.5 deep and 20.16 either side)
    else { const d = 18 + 12*Math.pow(rnd(), 1.4), a = (rnd()+rnd()-1)*0.66; x = Math.round(d*Math.cos(a)); y = Math.round(d*Math.sin(a)); if (x<18 && Math.abs(y)<22) x = 18 + Math.floor(rnd()*4); }   // outside it: 18 to 30 metres from goal, in front of it
    const k = kick(kind, o);
    return [kind, s, min, taker.p.id, o, goal, why, fouled, fouler.p.id, card, x, y, k[0], k[1], k[2]]; };
  // 1. the goals: which were penalties, which direct free kicks. Two numbers are drawn for every goal, noted or not, so that one goal's note never moves another's.
  m.scorers.forEach((k, i) => { const u = rnd(); rnd();
    if (as[i]!==0) return; const s = sideOf(k.side), xi = xiOf(s), x = xi.find(v => v.p===k.p); if (!x || !free(k.min, true)) return;
    let card = -1; m.cards.forEach((c, j) => { if (sideOf(c.side)!==s && (c.min===k.min || c.min===k.min-1) && !usedCard.has(j)) card = j; });   // the other side's card in its minute or the minute before (the later, if two)
    const dP = best(xi, k.min, C.PEN_BY), dF = best(xi, k.min, C.FK_BY), cw = card>=0? C.CARD : 1;
    const pP = Math.min(0.9, C.PEN*cw*(dP && dP.p===k.p? C.TAKER : 1)*(C.PEN_BY[x.slot]||0)), pF = Math.min(0.97-pP, C.FK*cw*(dF && dF.p===k.p? C.TAKER : 1)*(C.FK_BY[x.slot]||0));
    const kind = u<pP? 1 : u<pP+pF? 2 : 0; if (!kind || (kind===1 && pens>=C.PEN_MAX)) return;
    if (card>=0 && kind===2 && xiOf(1-s).some(v => v.p===m.cards[card].p && v.slot==='GK')) card = -1;                  // a goalkeeper's card is not a free kick's foul
    if ((cardAt[k.min]||0) > (card>=0 && m.cards[card].min===k.min? 1 : 0)) return;                                     // another card in the goal's own minute: no room for it
    const e = make(kind, s, k.min, x, 0, i, card); if (!e) return; out.push(e); held.add(k.min); if (card>=0) usedCard.add(card); if (kind===1) pens++; });
  // 2. the ones that were not scored: each is one of its taker's recorded shots that were not goals
  const spare = (x, onTarget) => onTarget? (target[x.p.id]||0) - (scored[x.p.id]||0) - (usedOn[x.p.id]||0) : (shots[x.p.id]||0) - (target[x.p.id]||0) - (usedOff[x.p.id]||0);
  const span = m.extra? 120 : 90, spLo = m.spLo || 1, spHi = m.spHi || span;   // (Stage S, S-d: a part of a match, its own minutes)
  const missed = (kind, s) => { const xi = xiOf(s), W = kind===1? C.PEN_BY : C.FK_BY; let o = 1 + among(kind===1? C.PEN_OUT : C.FK_OUT);
    for (let tries = 0; tries<6; tries++){ let card = -1, min = 0;
      if (tries<2 && rnd()<(kind===1? C.LINK_PEN : C.LINK_FK)){ const cs = []; m.cards.forEach((c, j) => { if (sideOf(c.side)!==s && !usedCard.has(j) && cardAt[c.min]===1 && free(c.min, false) && !(kind===2 && xiOf(1-s).some(v => v.p===c.p && v.slot==='GK'))) cs.push(j); });
        if (cs.length){ card = cs[Math.floor(rnd()*cs.length)]; min = m.cards[card].min; } }
      if (card<0){ min = spLo + Math.floor(rnd()*(spHi - spLo + 1)); if (cardAt[min] || !free(min, false)) continue; }
      let pool = xi.filter(x => on(x, min) && (W[x.slot]||0)>0 && spare(x, o===1)>0);
      if (!pool.length){ o = o===1? 2 + among(kind===1? [0.28, 0.72] : [0.08, 0.44, 0.48]) : 1; pool = xi.filter(x => on(x, min) && (W[x.slot]||0)>0 && spare(x, o===1)>0); }   // nobody has such a shot: the other kind of miss
      if (!pool.length) continue;
      const d = best(xi, min, W), taker = d && pool.includes(d) && rnd()<C.KEEPS? d : pick(pool, x => (pre.e[x.p.id]||0)*W[x.slot]);
      const e = make(kind, s, min, taker, o, -1, card); if (!e) continue;
      if (o===1) usedOn[taker.p.id] = (usedOn[taker.p.id]||0)+1; else usedOff[taker.p.id] = (usedOff[taker.p.id]||0)+1;
      out.push(e); held.add(min); if (card>=0) usedCard.add(card); if (kind===1) pens++; return; } };
  for (const s of [0, 1]){ const xg = s? m.xgA : m.xgH, g = s? m.gA : m.gH;
    if (rnd() < Math.min(0.5, C.MISS/(1-C.MISS)*C.PEN_GOALS*xg) && pens<C.PEN_MAX) missed(1, s);
    const n = Math.min(C.FK_MAX, poissonFrom(rnd, C.FK_SHOTS*Math.max(0, team.sh[s]-g))); for (let i=0;i<n;i++) missed(2, s); }
  out.sort((a, b) => a[2]-b[2] || a[1]-b[1]);
  return out; }
// The shoot-out of a tie settled on penalties, kick by kick: { f: the side that kicked first (0 home, 1 away), k: the kicks in
// order, each [side, the taker's id, outcome (0 scored, 1 saved, 2 the woodwork, 3 wide or over), aim, dive] as above,
// s: [the home side's score, the away side's] }. THE WINNER IS THE GAME'S OWN (m.extra, drawn by the simulation as it always was)
// and is never changed: whole shoot-outs are drawn, by the laws of 1991, until one comes out that the official winner wins.
// Those laws: a toss for who kicks first; five kicks each, in turn; it stops as soon as one side cannot be caught; level after
// five each, one kick each until one scores and the other does not; only players on the pitch at the end may kick (nobody sent
// off), each side through its own men in its own order, nobody a second time until all of his side have kicked, the goalkeeper
// included. (A side with more men did not have to leave any out before 2000.) Its goals are no player's goals and no shots.
function shootOut(m, pre, rnd){
  if (!m.extra || (m.extra!=='pens-H' && m.extra!=='pens-A')) return null; const C = CFG.RECORDS.SETPIECE, want = m.extra==='pens-H'? 0 : 1;
  const off = new Set(m.cards.filter(c => c.type==='R').map(c => c.p.id));
  const order = s => (m.S? m.S.end[s] : s? m.xiA : m.xiH).filter(x => !off.has(x.p.id)).map(x => ({ x, v: (pre.e[x.p.id]||1)*(C.SO_ORDER[x.slot]||0.5)*(0.85+0.3*rnd()) })).sort((a, b) => b.v-a.v || a.x.p.id-b.x.p.id).map(o => o.x);
  const men = [order(0), order(1)]; if (!men[0].length || !men[1].length) return null;
  const among = shares => { let t = rnd(), i = 0; while (i<shares.length-1 && (t -= shares[i])>0) i++; return i; };
  for (let attempt = 0; attempt<400; attempt++){ const f = rnd()<0.5? 0 : 1, k = [], sc = [0, 0], n = [0, 0]; let done = false;
    while (!done && k.length<80){ const s = k.length%2===0? f : 1-f, x = men[s][n[s]%men[s].length]; n[s]++;
      const o = rnd()<(C.SO_SCORE[x.slot]||0.7)? 0 : 1 + among(C.SO_OUT); let col, high = 0, dive;
      if (o===0){ col = among([0.4, 0.2, 0.4]); high = rnd()<0.35? 1 : 0; dive = rnd()<0.72? (col===1? (rnd()<0.5? 0 : 2) : (rnd()<0.75? 2-col : 1)) : col; }
      else if (o===1){ col = among([0.42, 0.16, 0.42]); high = rnd()<0.25? 1 : 0; dive = col; }
      else { col = among(o===2? [0.35, 0.3, 0.35] : [0.3, 0.4, 0.3]); dive = among([0.4, 0.2, 0.4]); }
      if (o===0) sc[s]++; k.push([s, x.p.id, o, o<=1? col + 3*high : col, dive]);
      if (n[0]<=5 && n[1]<=5 && !(n[0]===5 && n[1]===5)){ if (sc[0] > sc[1] + (5-n[1]) || sc[1] > sc[0] + (5-n[0])) done = true; }   // one side cannot be caught
      else if (n[0]===n[1] && sc[0]!==sc[1]) done = true; }                                                                         // level turns: one scored and the other did not
    if (done && (sc[0]>sc[1]? 0 : 1)===want) return { f, k, s: sc }; }
  return null; }
// the events of a match record with names on, in order: { kind 'pen' or 'fk', side 'H' or 'A', min, taker, outcome ('goal',
// 'saved', 'woodwork', 'wide', 'wall'), goal (its place among the scorers, or -1), why ('foul', 'handball', 'keeper'), fouled,
// fouler, card (its place among the cards, or -1), x, y, aim, dive, how }. An older record, which has none, gives null (not an
// empty list): nothing is made up for a match that was settled before these were kept.
const SP_OUT = ['goal', 'saved', 'woodwork', 'wide', 'wall'], SP_WHY = ['foul', 'handball', 'keeper'];
function setPieceRows(stats){ return stats && Array.isArray(stats.sp)? stats.sp.map(e => ({ kind: e[0]===1? 'pen' : 'fk', side: e[1]? 'A' : 'H', min: e[2], taker: e[3], outcome: SP_OUT[e[4]], goal: e[5], why: SP_WHY[e[6]], fouled: e[7], fouler: e[8], card: e[9], x: e[10], y: e[11], aim: e[12], dive: e[13], how: e[14] })) : null; }
// the shoot-out of a match record with names on: { first 'H' or 'A', score [home, away], kicks [{ side, taker, outcome, aim, dive }] }, or null
function shootOutRows(stats){ const p = stats && stats.pk; return p? { first: p.f? 'A' : 'H', score: p.s.slice(), kicks: p.k.map(e => ({ side: e[0]? 'A' : 'H', taker: e[1], outcome: SP_OUT[e[2]], aim: e[3], dive: e[4] })) } : null; }
const LINES = ['GK', 'DEF', 'MID', 'FWD'];
// the rows of a match record with names on: { id, side, slot, rating (tenths), shots, onTarget }
function statRows(stats){ return stats? stats.r.map((r, i) => { const o = { id: r[0], side: i<stats.nh? 'H' : 'A', slot: LINES[r[1]], rating: r[2], shots: r[3], onTarget: r[4] }; if (stats.on) o.on = stats.on[i]; return o; }) : []; }
// A player's record, kept on him as p.perf: a short list, because some 1,000 players carry one in every saved game.
//   [season, matches, goals, assists, shots, shots on target, the sum of his ratings (tenths), his best (tenths), player-of-the-match
//    awards, clean sheets (goalkeepers and defenders), his last five ratings, last season's line: matches, goals, assists, sum]
// It is begun (and last season's set aside as one line) the first time it is written to in a season. playerRecord() reads it.
const PF = { SEASON: 0, N: 1, G: 2, A: 3, SH: 4, SO: 5, T: 6, BEST: 7, MOTM: 8, CS: 9, FORM: 10, PREV: 11 };
function perfOf(state, p){ let r = p.perf;
  if (!r || r[PF.SEASON]!==state.season){ const prev = r && r[PF.SEASON]===state.season-1 && r[PF.N]? [r[PF.N], r[PF.G], r[PF.A], r[PF.T]] : null; r = p.perf = [state.season, 0, 0, 0, 0, 0, 0, 0, 0, 0, []]; if (prev) r.push(prev); }
  return r; }
// what the record says, read without changing it. now: this season; last: one line for last season, if it is known.
function playerRecord(state, p){
  const r = CFG.RECORDS.on && p? p.perf : null, none = { now: null, last: null }; if (!r) return none;
  const line = (season, n, g, a, t) => n? { season, matches: n, goals: g, assists: a, average: Math.round(t/n)/10 } : null;
  if (r[PF.SEASON]===state.season) return { now: r[PF.N]? Object.assign(line(r[PF.SEASON], r[PF.N], r[PF.G], r[PF.A], r[PF.T]), { shots: r[PF.SH], onTarget: r[PF.SO], best: r[PF.BEST]/10, awards: r[PF.MOTM], cleanSheets: r[PF.CS], form: r[PF.FORM].map(v => v/10) }) : null, last: r[PF.PREV]? line(state.season-1, ...r[PF.PREV]) : null };
  return r[PF.SEASON]===state.season-1? { now: null, last: line(r[PF.SEASON], r[PF.N], r[PF.G], r[PF.A], r[PF.T]) } : none; }
// Each manager's own matches of the season in hand, kept so that a report can be read again later: state.reports[his number] =
// { s: season, l: { week: record }, e: { week: record of a European match } }. One copy a manager, begun again each season.
function reportStore(state){ const all = state.reports || (state.reports = {}), i = state.cur||0; let R = all[i]; if (!R || R.s!==state.season) R = all[i] = { s: state.season, l: {}, e: {} }; return R; }
// the record of one of the current manager's own matches this season, as it was written when the match was settled (null if there is none)
function matchReport(state, week, euro){ const R = CFG.RECORDS.on && state.reports? state.reports[state.cur||0] : null; return R && R.s===state.season? (euro? R.e : R.l)[week] || null : null; }
// what a manager's own copy of the record carries besides: the scorers and the cards, so that the report can be read again later in the season
// (stage 2 adds the two clubs, what each side's chances were worth on the day and the home side's share of the ball, all of them the
// simulation's own figures, so that a report can be read again on its own: a European match keeps them nowhere else.)
function reportOf(m){ if (!m.stats) return null; const r2 = v => Math.round(100*v)/100;
  const out = Object.assign({}, m.stats, { sc: m.scorers.map(k => [k.side==='H'? 0 : 1, k.p.id, k.min]), cd: m.cards.map(c => [c.side==='H'? 0 : 1, c.p.id, c.min, c.type==='R'? 1 : 0]), hc: m.home.id, ac: m.away.id, xg: [r2(m.xgH), r2(m.xgA)] });   // side: 0 home, 1 away; a card: 1 a dismissal
  if (m.poss!==undefined) out.ps = Math.round(100*m.poss);
  if (m.stats.os) out.os = m.stats.os.map(e => e.slice());   // (Stage D: the offsides and disallowed goals)
  if (m.S){ out.tot = m.S.total; out.ch = []; m.S.changes.forEach((list, s) => { for (const c of list) out.ch.push([s, c.min, c.on, c.off, c.why]); });   // (Stage S, S-d: the changes, the injuries and the benches, for the report)
    out.inj = m.S.injuries.map(i => [i.side==='H'? 0 : 1, i.id, i.min]); if (m.S.bench) out.bn = m.S.bench.map(b => b.slice()); }
  return out; }

function pickScorer(xi, plan){
  const T = CFG.TACTICS, s = plan? plan.s : 0;
  const W = {FWD:5*(1-T.SHOOT_FWD*s), MID:2.5*(1+T.SHOOT_MID*s), DEF:0.7, GK:0.02};      // shooting on sight shares the goals with the midfield; working it in keeps them for the forwards
  const w = xi.map(x=>({x, w: effSkill(x.p,x.slot)*(W[x.slot])}));
  let t = rand()*w.reduce((s,v)=>s+v.w,0);
  for (const e of w){ t-=e.w; if (t<=0) return e.x.p; }
  return w[w.length-1].x.p;
}
function creditExtraTime(scorers, xiH, xiA, eH, eA, tH, tA){
  for (let i=0;i<eH;i++){ const p = pickScorer(xiH, tH); p.goals++; scorers.push({side:'H', p, min: rInt(91,120), et:true}); }
  for (let i=0;i<eA;i++){ const p = pickScorer(xiA, tA); p.goals++; scorers.push({side:'A', p, min: rInt(91,120), et:true}); }
}
function recordGate(club, att){
  const cap = club.safety<CFG.SAFETY_RESTRICT_BELOW? Math.round(club.capacity*0.6) : club.capacity;
  club.gates = club.gates||[]; club.gates.push({a:att, s:att>=cap}); if (club.gates.length>10) club.gates.shift();
}
function gateSummary(state, club){
  const support = supportOf(state, club); const target = demandTarget(state, club);
  const g = club.gates||[];
  const base = { support, target, bigGame: Math.round(support*1.3*1.15), capacity: club.capacity };
  if (!g.length) return Object.assign(base, { n:0 });
  const avg = Math.round(g.reduce((s,x)=>s+x.a,0)/g.length); const max = Math.max(...g.map(x=>x.a)); const sellouts = g.filter(x=>x.s).length;
  return Object.assign(base, { n:g.length, avg, max, sellouts, fill: avg/club.capacity, list:g.map(x=>x.a+(x.s?'*':'')) });
}

// ---------- Fixtures ----------
function makeLeagueFixtures(clubIds){
  const ids = shuffle(clubIds.slice()); const n = ids.length; const rounds = [];
  for (let r=0;r<n-1;r++){
    const rd = [];
    for (let i=0;i<n/2;i++){
      const a = ids[i], b = ids[n-1-i];
      rd.push(r%2===0? {h:a,a:b} : {h:b,a:a});
    }
    rounds.push(rd);
    ids.splice(1,0,ids.pop());
  }
  const back = rounds.map(rd=>rd.map(m=>({h:m.a,a:m.h})));
  return rounds.concat(back); // 30 rounds
}
function buildSchedule(state){
  const weeks = [];
  let lr = 0; const cr = {lc:0, fa:0};
  for (let w=1; w<=CFG.WEEKS; w++){
    const key = Object.keys(CFG.CUPS).find(k=>CFG.CUPS[k].weeks.includes(w));
    if (key) weeks.push({type:'cup', cup:key, round: cr[key]++});
    else weeks.push({type:'league', round: lr++});
  }
  state.schedule = weeks;
  state.fixtures = {};
  for (const d of [1,2,3,4]) state.fixtures[d] = makeLeagueFixtures(divClubs(state,d).map(c=>c.id));
  state.cups = {}; state.cupWinners = {};
  for (const key in CFG.CUPS){
    state.cups[key] = { alive: state.clubs.filter(c=>c.div>=1).map(c=>c.id), ties: [], round: 0, history: [] };
    state.cupWinners[key] = null;
    for (const c of state.clubs) c.cup[key] = {round:0, out:false};
    cupDraw(state, key);
  }
  buildEuro(state);
}

// ---------- Europe ----------
function englishSeeds(state){
  const d1 = divClubs(state,1).slice().sort((a,b)=>b.prestige-a.prestige);
  return { ec:[d1[0].id], cwc:[d1[3].id], uefa:[d1[1].id, d1[2].id] };
}
function buildEuro(state){
  const entr = state.euroEntrants || englishSeeds(state);
  const pool = divClubs(state,0).slice().sort((a,b)=>b.rating-a.rating);
  const take = (idx) => idx.map(i=>pool[i]).filter(Boolean).map(c=>c.id);
  const range = (a,b)=>{ const o=[]; for (let i=a;i<=b;i++) o.push(i); return o; };
  const euros = { ec: take([...range(0,19), ...range(32,36), ...range(58,63)]), cwc: take([...range(20,25), ...range(37,45)]), uefa: take([...range(26,31), ...range(46,53)]) };
  state.euro = {};
  for (const c of state.clubs) c.euro = null;
  for (const key in CFG.EURO.comps){
    const def = CFG.EURO.comps[key];
    const alive = shuffle(entr[key].concat(euros[key]).slice(0, def.size));
    const startRound = def.size===32? 0 : 1;
    state.euro[key] = { alive, ties: [], round: startRound, winner: null, history: [], entrants: alive.slice() };
    for (const id of alive) state.clubs[id].euro = { comp:key, round: startRound, out:false };
    euroDraw(state, key);
  }
}
function euroDraw(state, key){
  const e = state.euro[key]; const alive = shuffle(e.alive.slice()); e.ties = [];
  for (let i=0;i<alive.length;i+=2) e.ties.push({ a:alive[i], b:alive[i+1], g1:null, g2:null });
  for (const t of e.ties) for (const id of [t.a,t.b]) if (isHuman(state, id)){ const opp = state.clubs[id===t.a? t.b : t.a]; newsTo(state, id, `${CFG.EURO.comps[key].name} ${euroRoundName(key, e.round)}: drawn against ${opp.name}, first leg ${id===t.a?'at home':'away'}.`, 'cup'); }
}
function euroRoundName(key, round){ const size = CFG.EURO.comps[key].size; return size===32? ['First Round','Second Round','Quarter-Final','Semi-Final','Final'][round] : ['','First Round','Quarter-Final','Semi-Final','Final'][round]; }
function euroSlot(week){
  const L = CFG.EURO.legWeeks;
  for (let i=0;i<L.length;i++){ if (L[i][0]===week) return {slot:i, leg:1}; if (L[i][1]===week) return {slot:i, leg:2}; }
  if (week===CFG.EURO.finalWeek) return {final:true};
  return null;
}
function euroTieFor(state, clubId){
  const c = state.clubs[clubId]; if (!c.euro || c.euro.out || !state.euro) return null;
  const e = state.euro[c.euro.comp]; const t = e.ties.find(x=>x.a===clubId||x.b===clubId);
  if (!t) return e.alive.length===2? { final:true, opp: state.clubs[e.alive.find(id=>id!==clubId)], comp:c.euro.comp } : null;
  const opp = state.clubs[t.a===clubId? t.b : t.a];
  return { tie:t, opp, comp:c.euro.comp, round:e.round, homeFirst: t.a===clubId, g1:t.g1 };
}
function euroXI(state, club){
  const mg = managerOf(state, club.id);
  return mg? buildXI(state, club, mg.euroSel||[], club.euroFormation||club.formation) : autoSelect(state, club);
}
// the week's European matches, in the order they are played, each with what playMatch is given (Stage S, checkpoint S-c: made
// a list of its own so that with the substitution rules on their first halves can be played before any second half; with the
// rules off each is played and applied in turn, exactly as before)
function euroFixtures(state){
  const es = euroSlot(state.week), out = []; if (!es || !state.euro) return out;
  for (const key in CFG.EURO.comps){
    const def = CFG.EURO.comps[key]; const e = state.euro[key]; if (!e || e.winner!==null) continue;
    if (es.final){
      if (e.alive.length!==2) continue;
      const h = state.clubs[e.alive[0]], a = state.clubs[e.alive[1]];
      out.push({ key, final: true, h, a, opts: { knockout:true, neutral:true, finalAtt: def.finalAtt, xiH: euroXI(state,h), xiA: euroXI(state,a), comp: key+'-final' } });
      continue;
    }
    const compRound = es.slot;
    if (compRound!==e.round || !e.ties.length) continue;
    e.ties.forEach((t, ti) => {
      const A = state.clubs[t.a], B = state.clubs[t.b];
      const home = es.leg===1? A : B, away = es.leg===1? B : A;
      // (Stage S, with the rules on: the second leg knows from the start of extra time whether the tie needs it, from the aggregate
      // and away goals, so that extra time is played minute by minute in the match and nothing is drawn after it; see subsLegDecide)
      out.push({ key, ti, t, A, B, h: home, a: away, opts: Object.assign({ demandMult: CFG.EURO.crowdMult, xiH: euroXI(state,home), xiA: euroXI(state,away), comp: key, leg: es.leg }, es.leg===2 && subsOn(state)? { leg1: t.g1.slice() } : {}) });
    });
  }
  return out;
}
function playEuroWeek(state, results, play, fixtures){
  const es = euroSlot(state.week); if (!es || !state.euro) return;
  fixtures = fixtures || euroFixtures(state); play = play || (f => playMatchAny(state, f.h, f.a, f.opts));
  for (const key in CFG.EURO.comps){
    const def = CFG.EURO.comps[key]; const e = state.euro[key]; if (!e || e.winner!==null) continue;
    const mine = fixtures.filter(f => f.key===key);
    if (es.final){
      if (!mine.length) continue;
      const h = mine[0].h, a = mine[0].a;
      const m = play(mine[0]);
      m.euro = { comp:key, round: e.round, final:true }; results.push(m);
      const hWins = m.gH>m.gA || m.extra==='pens-H'; const winner = hWins? h : a, loser = hWins? a : h;
      const g = Math.round(m.att*def.finalTicket/2); credit(state, h, g, `${def.name} final gate`); credit(state, a, g, `${def.name} final gate`);
      credit(state, winner, def.prize[def.prize.length-1], `${def.name} winners' prize`); credit(state, loser, def.runnerUp, `${def.name} runners-up`);
      winner.euro.round++; loser.euro.out = true; e.winner = winner.id; e.alive = [winner.id]; e.ties = [];
      const wm = managerOf(state, winner.id); if (wm) wm.trophies[key] = (wm.trophies[key]||0)+1;
      confMatch(winner, loser, 'W', true); confMatch(loser, winner, 'L', true);
      newsAll(state, `${winner.name} win the ${def.name}, beating ${loser.name} ${Math.max(m.gH,m.gA)}-${Math.min(m.gH,m.gA)}${m.extra?' ('+(m.extra.startsWith('pens')?'on penalties':'aet')+')':''}.`, 'cup');
      e.history.push({ round:e.round, final:true, h:h.id, a:a.id, gH:m.gH, gA:m.gA, extra:m.extra });
      continue;
    }
    const compRound = es.slot;
    if (compRound!==e.round || !e.ties.length) continue;
    const prizeIdx = def.size===32? compRound : compRound-1;
    const nextAlive = [];
    for (const fx of mine){
      const t = fx.t, A = fx.A, B = fx.B, home = fx.h, away = fx.a;
      const m = play(fx);
      m.euro = { comp:key, round: compRound, leg: es.leg };
      credit(state, home, Math.round(m.att*ticketOf(home)), `${def.name} gate`); recordGate(home, m.att);
      if (es.leg===1){ t.g1 = [m.gH, m.gA]; results.push(m); const rh = m.gH>m.gA?'W':m.gH<m.gA?'L':'D'; confMatch(home, away, rh, true); confMatch(away, home, rh==='W'?'L':rh==='L'?'W':'D', true); continue; }
      // second leg: aggregate, away goals, extra time, penalties
      let gH = m.gH, gA = m.gA;
      let aggA = t.g1[0] + gA, aggB = t.g1[1] + gH;   // A's goals: home in leg 1 + away in leg 2
      let winner = null;
      if (m.S){ if (aggA!==aggB) winner = aggA>aggB? A : B; else if (!m.extra) winner = gA>t.g1[1]? A : B; else winner = m.extra==='pens-H'? home : away; }   // (Stage S: settled in the match, extra time and all)
      else if (aggA!==aggB) winner = aggA>aggB? A : B;
      else if (gA!==t.g1[1]) winner = gA>t.g1[1]? A : B;   // away goals: A scored gA away, B scored g1[1] away
      else {
        const eH = poisson(m.xgH*0.3), eA = poisson(m.xgA*0.3);
        if (eH!==eA){ gH+=eH; gA+=eA; aggA+=eA; aggB+=eH; winner = aggA>aggB? A : B; m.extra='aet'; creditExtraTime(m.scorers, m.xiH, m.xiA, eH, eA, m.tH, m.tA); m.scorers.sort((a,b)=>a.min-b.min); reconcileRecord(m.scorers, m.cards); }
        else { const hp = rand()<0.5; winner = hp? home : away; m.extra = hp? 'pens-H':'pens-A'; }
      }
      m.gH = gH; m.gA = gA; m.agg = { a:aggA, b:aggB }; t.g2 = [gH, gA]; m.winner = winner.id; results.push(m);
      const loser = winner===A? B : A;
      credit(state, winner, def.prize[prizeIdx], `${def.name} prize money`);
      winner.euro.round = compRound+1; loser.euro.out = true; nextAlive.push(winner.id);
      confMatch(winner, loser, 'W', true); confMatch(loser, winner, 'L', true);
      for (const c of [A,B]) if (isHuman(state, c.id)) newsTo(state, c.id, `${def.name}: ${winner===c? 'through' : 'out'}, ${aggA===aggB? (m.extra&&m.extra.startsWith('pens')? 'on penalties' : m.extra==='aet'? 'after extra time' : 'on away goals') : aggA+'-'+aggB+' on aggregate'} against ${(winner===c? loser : winner).name}.`, winner===c? 'cup':'warn');
      e.history.push({ round:compRound, a:t.a, b:t.b, g1:t.g1, g2:t.g2, extra:m.extra, winner:winner.id });
    }
    if (es.leg!==2) continue;
    e.alive = nextAlive; e.round = compRound+1;
    if (nextAlive.length>2) euroDraw(state, key); else { e.ties = []; if (nextAlive.length===2) for (const id of nextAlive) if (isHuman(state,id)) newsTo(state, id, `${def.name} final: ${state.clubs[nextAlive.find(x=>x!==id)].name} at a neutral ground in week ${CFG.EURO.finalWeek}.`, 'cup'); }
  }
}
function euroQualifiers(state, summary){
  const tb = summary.tables[1].map(r=>r.id);
  const champ = tb[0]; const faW = summary.cupWinners.fa; const faRU = state.cupRunnersUp? state.cupRunnersUp.fa : null;
  const cwc = (faW!==null && faW!==undefined && faW!==champ)? faW : (faRU!==null && faRU!==undefined && faRU!==champ? faRU : tb[1]);
  const uefa = []; for (const id of tb.slice(1)){ if (uefa.length>=2) break; if (id!==champ && id!==cwc) uefa.push(id); }
  return { ec:[champ], cwc:[cwc], uefa };
}
function euroStatus(state, club){
  if (!club.euro || !state.euro) return null;
  const def = CFG.EURO.comps[club.euro.comp]; const e = state.euro[club.euro.comp];
  const won = e.winner===club.id;
  return { comp: club.euro.comp, name: def.name, short: def.short, out: club.euro.out, won, round: club.euro.round, roundName: euroRoundName(club.euro.comp, Math.min(club.euro.round, def.size===32?4:4)) };
}

// ---------- League table ----------
function tableFor(state, div){
  return divClubs(state, div).slice().sort((a,b)=>{
    const s=a.st, t=b.st;
    return (t.pts-s.pts)||((t.gf-t.ga)-(s.gf-s.ga))||(t.gf-s.gf)||a.name.localeCompare(b.name);
  });
}
function updatePositions(state){
  for (const d of [1,2,3,4]) tableFor(state,d).forEach((c,i)=>c.leaguePos=i+1);
}
function recordLeague(m){
  const h=m.home.st, a=m.away.st;
  h.p++; a.p++; h.gf+=m.gH; h.ga+=m.gA; a.gf+=m.gA; a.ga+=m.gH;
  if (m.gH>m.gA){ h.w++; a.l++; h.pts+=3; }
  else if (m.gH<m.gA){ a.w++; h.l++; a.pts+=3; }
  else { h.d++; a.d++; h.pts++; a.pts++; }
}

// ---------- Managers (hot-seat) ----------
const MGR_FIELDS = ['userClub','managerName','userSel','euroSel','sponsor','seasonTicket','loan','preseason','jobOffer','jobOfferExpires','sackOffer','gameOver','userResults','userEuro','offers','transferList','news','seasonSummary','scoutReport'];
function isHuman(state, clubId){ return state.managers.some(m=>!m.retired && m.userClub===clubId); }
function managerOf(state, clubId){ return state.managers.find(m=>!m.retired && m.userClub===clubId) || null; }
function activeManagers(state){ return state.managers.filter(m=>!m.retired); }
function setCurrent(state, idx){ const m = state.managers[idx]; if (!m) return; state.cur = idx; for (const f of MGR_FIELDS) state[f] = m[f]; }
function saveCurrent(state){ const m = state.managers[state.cur]; if (!m) return; for (const f of MGR_FIELDS) m[f] = state[f]; }
function withManager(state, idx, fn){ const keep = state.cur; saveCurrent(state); setCurrent(state, idx); const r = fn(state); saveCurrent(state); setCurrent(state, keep); return r; }
function newsTo(state, clubId, text, kind='info'){ const m = managerOf(state, clubId); if (!m) return; const arr = (state.managers[state.cur]===m && state.news)? state.news : (m.news = m.news||[]); arr.unshift({s:state.season, w:state.week, text, kind}); if (arr.length>40) arr.pop(); }
function newsAll(state, text, kind='info'){ for (const m of activeManagers(state)){ const arr = (state.managers[state.cur]===m && state.news)? state.news : (m.news = m.news||[]); arr.unshift({s:state.season, w:state.week, text, kind}); if (arr.length>40) arr.pop(); } }
function retireManager(state, idx){
  const m = state.managers[idx]; if (!m) return; saveCurrent(state); m.retired = true;
  const c = state.clubs[m.userClub]; if (c.players.length<16) youthFill(state, c, 16);
  const next = state.managers.findIndex(x=>!x.retired);
  if (next>=0) setCurrent(state, next);
}
function standings(state){
  return activeManagers(state).map(m=>{ const c = state.clubs[m.userClub]; const h = c.history[c.history.length-1]; const pos = (state.week===1 && h)? h.pos : c.leaguePos; return { m, c, pos, score: (5-c.div)*100 - pos + (c.balance>0? Math.min(c.balance,1e6)/1e7 : 0) }; })
    .sort((a,b)=>b.score-a.score);
}

// ---------- Finance ----------
function turnover(state, club){ return Math.min(supportOf(state, club)*priceFactor(club), club.capacity)*ticketOf(club)*15 + CFG.TV[club.div] + sponsorBase(state, club); }
function setTicketPrice(state, price){
  const u = state.clubs[state.userClub];
  price = Math.round(price*2)/2;
  if (!isFinite(price) || price<CFG.TICKET_MIN || price>CFG.TICKET_MAX) return `Tickets must be between £${CFG.TICKET_MIN} and £${CFG.TICKET_MAX}.`;
  u.ticket = price; return null;
}
function ticketAdvice(state, club){
  const going = CFG.TICKET[club.div], cur = ticketOf(club), e = CFG.TICKET_ELASTICITY;
  const support = supportOf(state, club), cap = club.capacity;
  const gateAt = p => Math.min(cap, Math.round(support*Math.pow(p/going, -e)));
  let suggested = going;
  if (support > cap) suggested = going*Math.pow(support/cap, 1/e);     // the price at which a typical crowd just fills the ground
  suggested = Math.round(clamp(suggested, going*0.8, going*2.5)*2)/2;
  return { current: cur, going, suggested, gateNow: gateAt(cur), gateSuggested: gateAt(suggested), revenueNow: Math.round(gateAt(cur)*cur), revenueSuggested: Math.round(gateAt(suggested)*suggested), sellingOut: gateAt(cur)>=cap };
}
function overdraftLimit(state, club){ return Math.max(CFG.OVERDRAFT_MIN, round500(turnover(state, club)*CFG.OVERDRAFT_TURNOVER)); }
function ticketOf(club){ return club.ticket || CFG.TICKET[club.div]; }
function priceFactor(club){ return Math.pow(ticketOf(club)/CFG.TICKET[club.div], -CFG.TICKET_ELASTICITY); }
function credit(state, club, amount, label){
  club.balance += amount;
  if (isHuman(state, club.id)){ club.ledger.push({s:state.season, w:state.week, label, amount}); if (club.ledger.length>ledgerKeep()) club.ledger.shift(); }
}
// the wage of one role at one grade before the division's rate: the table, except that no youth coach costs nothing (Q38)
function staffRoleWage(role, grade){ return role==='youth' && !grade && CFG.QB5E.NO_YOUTH_WAGE? 0 : CFG.STAFF_WAGE[grade||0]; }
function staffWages(club){ const m = CFG.STAFF_DIV_MULT[club.div]; return Math.round(m*(CFG.STAFF_WAGE[club.staff.coach]+CFG.STAFF_WAGE[club.staff.physio]+CFG.STAFF_WAGE[club.staff.scout]+staffRoleWage('youth', club.staff.youth||0))); }   // the ongoing weekly wage: the staff employed now
// UI21 with Q32 (Q-b5e, CFG.QB5E.STAFF_WEEK): for each role, the week is paid at the highest grade employed during it. club.staffPaid
// notes, role by role, the highest grade since the week was last settled; it exists only in a week in which the staff were changed
// (setStaff makes it, from the staff employed before the change), is part of the saved game, and goes when the week is settled. A
// club without it (no change this week, a game from before the rule, a club just taken over) is paid for the staff it has.
const STAFF_ROLES = ['coach','physio','scout','youth'];
function staffGradesThisWeek(club){ const s = club.staff, p = CFG.QB5E.STAFF_WEEK && club.staffPaid; const g = {}; for (const r of STAFF_ROLES) g[r] = Math.max(s[r]||0, p? (p[r]||0) : 0); return g; }
function staffWagesThisWeek(club){ const m = CFG.STAFF_DIV_MULT[club.div], g = staffGradesThisWeek(club); return Math.round(m*STAFF_ROLES.reduce((a, r)=>a + staffRoleWage(r, g[r]), 0)); }   // the wage committed for this week
function weeklyFinance(state, club){
  const wages = squadOf(state, club).reduce((s,p)=>s+p.wage,0);
  credit(state, club, -wages, 'Wages');
  credit(state, club, -staffWagesThisWeek(club), 'Staff wages');
  // UI21 (Q-b5e, CFG.QB5E.YOUTH_COACH): the season's youth coaching, [sum of the weekly grades, weeks], each week at the grade paid
  // for it (under the staff wage rule the highest employed in the week). Kept for every league club; read at the summer intake.
  if (CFG.QB5E.YOUTH_COACH && club.div>0){ const r = club.youthRec || (club.youthRec = [0, 0]); r[0] += staffGradesThisWeek(club).youth||0; r[1]++; }
  if (club.staffPaid) delete club.staffPaid;   // (UI21: the week paid, the note starts again from the staff then employed)
  if (club.reserves && club.reserves.length) credit(state, club, -club.reserves.length*CFG.YOUTH_WAGE, 'Youth wages');
  credit(state, club, -Math.round(club.capacity*CFG.GROUND_COST_PER_SEAT), 'Ground upkeep');
  if (club.balance<0) credit(state, club, -Math.round(-club.balance*CFG.INTEREST_WEEKLY), 'Overdraft interest');
  else if (club.balance>0) credit(state, club, Math.round(club.balance*CFG.DEPOSIT_WEEKLY), 'Bank interest');
}

// ---------- Board confidence ----------
function confMatch(club, opp, result, isCup){
  const strongerOpp = opp.prestige>club.prestige;
  let d = 0;
  if (result==='W') d = strongerOpp? 4 : 2;
  else if (result==='D') d = strongerOpp? 1 : 0;
  else d = strongerOpp? -2 : -4;
  if (isCup) d *= 0.5;
  club.confidence = clamp(club.confidence + d, 0, 100);
}

// ---------- News ----------
function news(state, text, kind='info'){ state.news.unshift({s:state.season, w:state.week, text, kind}); if (state.news.length>40) state.news.pop(); }

// ---------- Week ----------
function cupDraw(state, key){
  const cup = state.cups[key];
  const alive = shuffle(cup.alive.slice());
  cup.ties = [];
  for (let i=0;i<alive.length;i+=2) cup.ties.push({h:alive[i], a:alive[i+1]});
}
const CUP_ROUND_NAMES = ['First Round','Second Round','Third Round','Quarter-Final','Semi-Final','Final'];

// The week (Stage S, checkpoint S-c, reorganised so that with the substitution rules on it can be played in two steps: the
// first halves, the half-time decisions, then the second halves and everything that follows them; see subsWeekStart). With the
// rules off the week is played exactly as before, in the same order: weekOpen, the round (weekFixtures and weekRound, each
// match played and applied in turn), Europe (playEuroWeek), weekClose.
function advanceWeek(state){
  if (subsOn(state)) return subsAdvanceWeek(state);
  const ctx = weekOpen(state), results = [];
  weekRound(state, ctx.wk, weekFixtures(state, ctx.wk), f => playMatchAny(state, f.h, f.a, f.opts), results);
  playEuroWeek(state, results);
  return weekClose(state, ctx, results);
}
function weekOpen(state){
  const wk = state.schedule[state.week-1];
  saveCurrent(state);
  const keepCur = state.cur;
  for (const m of activeManagers(state)){
    withManager(state, state.managers.indexOf(m), st=>{
      if (st.preseason && st.preseason.pending) applyPreseasonDefaults(st);
      const c = st.clubs[st.userClub]; c.xi = buildXI(st, c, st.userSel||[], c.formation);
    });
  }
  return { wk, keepCur };
}
// the round's matches, in the order they are played, each with what playMatch is given
function weekFixtures(state, wk){
  const out = [];
  if (wk.type==='league'){
    for (const d of [1,2,3,4]){
      for (const f of state.fixtures[d][wk.round]){
        const h = state.clubs[f.h], a = state.clubs[f.a];
        const opts = {};
        if (h.xi) opts.xiH = h.xi;
        if (a.xi) opts.xiA = a.xi;
        opts.comp = 'league';
        out.push({ h, a, opts });
      }
    }
  } else {
    const key = wk.cup, cup = state.cups[key], def = CFG.CUPS[key];
    const r = wk.round; cup.round = r;
    const neutral = r===5;
    for (const t of cup.ties){
      const h = state.clubs[t.h], a = state.clubs[t.a];
      const opts = {knockout:true, neutral, finalAtt: def.finalAtt};
      if (h.xi) opts.xiH = h.xi;
      if (a.xi) opts.xiA = a.xi;
      opts.comp = key;
      out.push({ h, a, opts });
    }
  }
  return out;
}
// the round's matches played (play) and applied, one after another
function weekRound(state, wk, fixtures, play, results){
  if (wk.type==='league'){
    for (const fx of fixtures){
        const h = fx.h, a = fx.a;
        const m = play(fx);
        recordLeague(m); results.push(m);
        const hmg = managerOf(state, h.id); const holders = (hmg && hmg.seasonTicket)? Math.round(hmg.seasonTicket.sold*CFG.ST_HOLDER_WALKUP) : 0;
        credit(state, h, Math.round(Math.max(0, m.att-holders)*ticketOf(h)), 'Gate receipts');
        recordGate(h, m.att);
        const rh = m.gH>m.gA?'W':m.gH<m.gA?'L':'D', ra = rh==='W'?'L':rh==='L'?'W':'D';
        confMatch(h,a,rh,false); confMatch(a,h,ra,false);
    }
    updatePositions(state);
  } else {
    const key = wk.cup, cup = state.cups[key], def = CFG.CUPS[key];
    const r = wk.round;
    const neutral = r===5;
    const nextAlive = [];
    for (const fx of fixtures){
      const h = fx.h, a = fx.a;
      const m = play(fx); m.cup = r; m.cupKey = key; results.push(m);
      const hWins = m.gH>m.gA || m.extra==='pens-H';
      const winner = hWins? h : a, loser = hWins? a : h;
      if (neutral){ const g = Math.round(m.att*def.finalTicket/2); credit(state,h,g,`${def.name} final gate`); credit(state,a,g,`${def.name} final gate`); }
      else { credit(state, h, Math.round(m.att*ticketOf(h)), `${def.name} gate`); recordGate(h, m.att); }
      credit(state, winner, def.prize[r], `${def.name} prize money`);
      if (r===5) credit(state, loser, def.runnerUp, `${def.name} runner-up`);
      winner.cup[key].round = r+1; loser.cup[key].out = true; nextAlive.push(winner.id);
      confMatch(winner, loser, 'W', true); confMatch(loser, winner, 'L', true);
      if (r===5){ state.cupWinners[key] = winner.id; state.cupRunnersUp = state.cupRunnersUp||{}; state.cupRunnersUp[key] = loser.id; const wm = managerOf(state, winner.id); if (wm) wm.trophies[key]++; newsAll(state, `${winner.name} win the ${def.name}, beating ${loser.name} ${Math.max(m.gH,m.gA)}-${Math.min(m.gH,m.gA)}${m.extra?' ('+(m.extra.startsWith('pens')?'on penalties':'aet')+')':''}.`, 'cup'); }
    }
    cup.alive = nextAlive;
    if (nextAlive.length>1) cupDraw(state, key); else cup.ties = [];
    cup.history.push(results.map(m=>({h:m.home.id,a:m.away.id,gH:m.gH,gA:m.gA,extra:m.extra})));
  }
}
function weekClose(state, ctx, results){
  const wk = ctx.wk, keepCur = ctx.keepCur;
  if (CFG.SCOUTING.on) noteForm(state, results);                      // each club's latest results, for a scout's report (a record only)
  if (CFG.RECORDS.on) for (const m of results) matchStats(state, m);   // the week's matches are settled: their statistics, ratings and records, once (a record only: no random number of the game's is drawn)
  // recovery + finance for all clubs
  const fresh = new Set(); for (const m of results) for (const p of m.injuries) fresh.add(p.id);
  for (const c of state.clubs){
    c.xi = null;
    const rec = 5 + CFG.PHYSIO_RECOVERY[c.staff.physio] + (isHuman(state, c.id)? CFG.TRAIN[c.training].fit : 0);
    const pri = c.priority!=null && isHuman(state, c.id)? priorityOf(state, c) : null;   // the priority player's extra sessions cost him fitness
    for (const p of squadOf(state,c)){
      if (p.injury>0 && !fresh.has(p.id)) p.injury--;
      if (pri && p.id===pri.id && !(p.injury>0) && p.fitness>=CFG.TRAINING.FIT_MIN) p.fitness = clamp(p.fitness+rec-CFG.TRAINING.PRIORITY_FIT, 30, 100);
      else p.fitness = clamp(p.fitness+rec, 30, 100);
    }
    weeklyFinance(state, c);
  }
  for (const mg of activeManagers(state)){
    withManager(state, state.managers.indexOf(mg), st=>{
      const u = st.clubs[st.userClub];
      trainingWeek(st, u);
      groundWeek(st, u, results);
      loanWeek(st, u);
      eventsWeek(st, u, results);
      if (st.sponsor && st.sponsor.type==='perwin' && wk.type==='league'){
        const m = results.find(x=>x.home.id===u.id||x.away.id===u.id);
        if (m){ const won = (m.home.id===u.id && m.gH>m.gA) || (m.away.id===u.id && m.gA>m.gH); if (won) credit(st, u, st.sponsor.perWin, `${st.sponsor.name} win bonus`); }
      }
      moraleWeek(st, u, results);
      contractWeek(st, u);
      for (const m of results.filter(x=>x.home.id===u.id||x.away.id===u.id)){
        for (const b of m.bans) if (b.p.club===u.id) news(st, `${b.p.name} suspended for ${b.n} match${b.n>1?'es':''} (${b.why}).`, 'injury');
        for (const c of m.cards) if (c.p.club===u.id && c.type==='Y' && CFG.CARD.yellowBans.includes(c.p.yellows+1)) news(st, `${c.p.name} is one booking away from a ban.`, 'warn');
      }
      const userMatch = results.find(m=>!m.euro && (m.home.id===u.id||m.away.id===u.id));
      if (userMatch){
        for (const p of userMatch.injuries) if (p.club===u.id) news(st, `${p.name} injured, out for ${p.injury} week${p.injury>1?'s':''}.`, 'injury');
        const home = userMatch.home.id===u.id;
        st.userResults[st.week] = { opp: home? userMatch.away.id : userMatch.home.id, home, gF: home? userMatch.gH : userMatch.gA, gA: home? userMatch.gA : userMatch.gH, extra: userMatch.extra, cup: userMatch.cupKey||null, round: userMatch.cup, club: u.id };
        if (CFG.TACTICS.on && userMatch.poss!==undefined){ const r = st.userResults[st.week]; r.poss = Math.round(100*(home? userMatch.poss : 1-userMatch.poss)); r.xg = [Math.round(100*(home? userMatch.xgH : userMatch.xgA))/100, Math.round(100*(home? userMatch.xgA : userMatch.xgH))/100]; r.plan = home? userMatch.tH : userMatch.tA; r.oppPlan = home? userMatch.tA : userMatch.tH; }
        if (CFG.RECORDS.on && userMatch.stats) reportStore(st).l[st.week] = reportOf(userMatch);
      }
      const euroMatch = results.find(m=>m.euro && (m.home.id===u.id||m.away.id===u.id));
      if (euroMatch){
        for (const p of euroMatch.injuries) if (p.club===u.id) news(st, `${p.name} injured in Europe, out for ${p.injury} week${p.injury>1?'s':''}.`, 'injury');
        const home = euroMatch.home.id===u.id;
        st.userEuro = st.userEuro||{};
        st.userEuro[st.week] = { opp: home? euroMatch.away.id : euroMatch.home.id, home, gF: home? euroMatch.gH : euroMatch.gA, gA: home? euroMatch.gA : euroMatch.gH, extra: euroMatch.extra, comp: euroMatch.euro.comp, round: euroMatch.euro.round, leg: euroMatch.euro.leg, final: !!euroMatch.euro.final, agg: euroMatch.agg? (euroMatch.home.id===u.id? [euroMatch.agg.b, euroMatch.agg.a] : [euroMatch.agg.a, euroMatch.agg.b]) : null, club: u.id };
        if (euroMatch.agg && u.id===euroMatch.away.id){ /* away side is A in leg 2 */ st.userEuro[st.week].agg = [euroMatch.agg.a, euroMatch.agg.b]; }
        if (euroMatch.agg && u.id===euroMatch.home.id){ st.userEuro[st.week].agg = [euroMatch.agg.b, euroMatch.agg.a]; }
        if (CFG.RECORDS.on && euroMatch.stats) reportStore(st).e[st.week] = reportOf(euroMatch);
      }
      transferWeek(st);
      u.confidence = clamp(u.confidence + CFG.CONF_REVERT*(50-u.confidence), 0, 100);
      u.overdraftWeeks = u.balance < -overdraftLimit(st, u) ? u.overdraftWeeks+1 : 0;
      if (u.overdraftWeeks===CFG.OVERDRAFT_SACK_WEEKS-4) news(st, 'The bank is threatening to call in the overdraft. Sort the finances out.', 'warn');
      if (u.overdraftWeeks>=CFG.OVERDRAFT_SACK_WEEKS){ st.gameOver = 'The bank called in the overdraft. The board have sacked you.'; }
      if (u.confidence<=CFG.SACK_CONF && st.week>8){ st.gameOver = 'The board have lost patience with results. You have been sacked.'; }
      midSeasonJobs(st, u);
      if (st.jobOffer!==null && ((st.jobOfferExpires!==undefined && st.week>st.jobOfferExpires) || heldByAnother(st, st.jobOffer))){ news(st, `${st.clubs[st.jobOffer].name} have appointed someone else.`, 'job'); st.jobOffer = null; }
      if (st.gameOver && !st.sackOffer) st.sackOffer = bottomClub(st);
    });
  }
  for (const m of results) recordMatch(state, m);
  freeAgentWeek(state);
  state.lastResults = results;
  state.lastWeek = wk;
  state.lastSlim = results.map(m=>({h:m.home.id, a:m.away.id, gH:m.gH, gA:m.gA, extra:m.extra, div:m.home.div, cup:m.cup, cupKey:m.cupKey, att:m.att, euro:m.euro||null, agg:m.agg||null}));
  state.lastWeekInfo = { season: state.season, week: state.week, type: wk.type, cup: wk.cup, round: wk.round };
  for (const mg of state.managers) mg.ready = false;
  if (state.week>=CFG.WEEKS) endSeason(state); else state.week++;
  if (state.subs) subsSeasonNews(state);
  setCurrent(state, keepCur);
  return results;
}

// ---------- Records, honours, careers ----------
const SCORE = { ec:100, cwc:60, uefa:60, fa:40, lc:25, title:{1:60, 2:25, 3:15, 4:10}, promo:{1:30, 2:20, 3:10}, season:2 };
function clubRecords(state, club){
  state.records = state.records||{};
  return state.records[club.id] || (state.records[club.id] = { scorers:{}, bigWin:null, bigLoss:null, gate:null, feeIn:null, feeOut:null, unbeaten:{best:0, bestSeason:null, cur:0} });
}
function recordMatch(state, m){
  const comp = m.euro? CFG.EURO.comps[m.euro.comp].short : m.cupKey? CFG.CUPS[m.cupKey].short : 'League';
  for (const side of ['H','A']){
    const c = side==='H'? m.home : m.away; if (c.div===0) continue;
    const r = clubRecords(state, c);
    const gf = side==='H'? m.gH : m.gA, ga = side==='H'? m.gA : m.gH; const opp = side==='H'? m.away : m.home;
    if (gf>ga && (!r.bigWin || gf-ga>r.bigWin.gf-r.bigWin.ga || (gf-ga===r.bigWin.gf-r.bigWin.ga && gf>r.bigWin.gf))) r.bigWin = { gf, ga, opp: opp.name, season: state.season, comp };
    if (ga>gf && (!r.bigLoss || ga-gf>r.bigLoss.ga-r.bigLoss.gf)) r.bigLoss = { gf, ga, opp: opp.name, season: state.season, comp };
    if (side==='H' && !m.neutral && (!r.gate || m.att>r.gate.att)) r.gate = { att: m.att, opp: opp.name, season: state.season, comp };
    if (comp==='League'){ if (gf>=ga){ r.unbeaten.cur++; if (r.unbeaten.cur>r.unbeaten.best){ r.unbeaten.best = r.unbeaten.cur; r.unbeaten.bestSeason = state.season; } } else r.unbeaten.cur = 0; }
    for (const sc of m.scorers){ if (sc.p.club!==c.id) continue; const e = r.scorers[sc.p.id] || (r.scorers[sc.p.id] = { name: sc.p.name, goals: 0 }); e.goals++; e.name = sc.p.name; }
  }
}
function recordFee(state, p, from, to, price){
  if (!price) return;
  if (from && from.div>=1){ const r = clubRecords(state, from); if (!r.feeOut || price>r.feeOut.amount) r.feeOut = { amount: price, name: p.name, other: to? to.name : 'abroad', season: state.season }; }
  if (to && to.div>=1){ const r = clubRecords(state, to); if (!r.feeIn || price>r.feeIn.amount) r.feeIn = { amount: price, name: p.name, other: from? from.name : 'free agent', season: state.season }; }
}
function topClubScorers(state, club, n=10){ const r = clubRecords(state, club); return Object.values(r.scorers).sort((a,b)=>b.goals-a.goals).slice(0,n); }
function careerOf(m){ return m.career || (m.career = { seasons:0, clubs:[], firstTitle:null, firstEuro:null, titles:{1:0,2:0,3:0,4:0}, mode:'classic', best:null }); }
function careerScore(m){
  const t = m.trophies||{}, c = careerOf(m); let s = 0;
  s += (t.ec||0)*SCORE.ec + (t.cwc||0)*SCORE.cwc + (t.uefa||0)*SCORE.uefa + (t.fa||0)*SCORE.fa + (t.lc||0)*SCORE.lc;
  for (const d of [1,2,3,4]) s += (c.titles[d]||0)*SCORE.title[d];
  s += (c.promoInto||[]).reduce((x,d)=>x+(SCORE.promo[d]||0), 0);
  s += Math.min(40, c.seasons*SCORE.season);
  return s;
}
function careerSummary(state, m){
  const c = careerOf(m); const t = m.trophies||{};
  return { manager: m.managerName, score: careerScore(m), seasons: c.seasons, clubs: c.clubs.map(x=>x.name), trophies: { ec:t.ec||0, cwc:t.cwc||0, uefa:t.uefa||0, fa:t.fa||0, lc:t.lc||0, titles: c.titles, promo: (c.promoInto||[]).length }, firstTitle: c.firstTitle, firstEuro: c.firstEuro, mode: c.mode, currentClub: state.clubs[m.userClub].name, division: state.clubs[m.userClub].div, retired: !!m.retired };
}
function noteClub(state, m){ const c = careerOf(m); const club = state.clubs[m.userClub]; const last = c.clubs[c.clubs.length-1]; if (!last || last.id!==club.id) c.clubs.push({ id: club.id, name: club.name, from: state.season }); }

// ---------- Youth academy ----------
function reservesOf(state, club){ club.reserves = (club.reserves||[]).filter(id=>state.players[id] && state.players[id].reserve && state.players[id].club===club.id); return club.reserves.map(id=>state.players[id]); }
function academyWeek(state, club){
  if (!club.academyBuild) return;
  club.academyBuild.weeksLeft--;
  if (club.academyBuild.weeksLeft<=0){ club.academy = club.academyBuild.level; club.academyBuild = null; news(state, `The youth academy is now grade ${club.academy}.`, 'info'); }
}
function upgradeAcademy(state){
  const u = state.clubs[state.userClub]; const lvl = (u.academy||1);
  if (lvl>=4) return 'The academy is as good as it gets.';
  if (u.academyBuild) return 'The builders are already in.';
  const cost = CFG.ACADEMY_COST[lvl];
  if (u.balance - cost < -overdraftLimit(state, u)) return 'The bank will not fund that.';
  credit(state, u, -cost, `Academy grade ${lvl+1}`); u.academyBuild = { level: lvl+1, weeksLeft: CFG.ACADEMY_WEEKS[lvl] };
  news(state, `Work starts on the grade ${lvl+1} academy. Ready in ${CFG.ACADEMY_WEEKS[lvl]} weeks.`, 'info');
  return null;
}
// The youth coach's part in the intake. With the Q-b5e rule (approved by John, 18 December 2026, 11:22, Option A of Y1) it goes by
// the season's average grade G (0 none, 1 Average, 2 Good, 3 Excellent): every prospect gets round(4 x G) points of room to grow,
// and an extra prospect comes when G is 1.5 or more. A youth coach kept unchanged all season gives G = his grade, so the intake is
// exactly the intake of before, to the random number. Without a record (no week settled) the grade employed now. Rule off: the
// grade employed at the intake, as before.
function youthCoaching(club){
  const g = club.staff.youth||0, r = club.youthRec;
  if (!CFG.QB5E.YOUTH_COACH || !r || !r[1]) return { bonus: g*4, extra: g>=2, sum: g, weeks: 0, avg: g };
  return { bonus: Math.round(4*r[0]/r[1]), extra: 2*r[0] >= 3*r[1], sum: r[0], weeks: r[1], avg: r[0]/r[1] };
}
// The intake's own player maker: n prospects for the club's academy grade and division, with the youth coach's points of room
// (Q-b5e: also used, at game creation, for the two starting youth players of UI22).
function youthMake(state, club, n, bonus){
  const lvl = club.academy||1;
  const counts = {GK:0,DEF:0,MID:0,FWD:0}; squadOf(state,club).forEach(p=>counts[p.pos]++); reservesOf(state,club).forEach(p=>counts[p.pos]++);
  const out = [];
  for (let i=0;i<n;i++){
    const want = counts.GK<2? 'GK' : pick(['DEF','DEF','MID','MID','FWD','FWD']); counts[want]++;
    const base = (CFG.DIV_MEAN[club.div]||36) - 14 + 2*lvl;
    const p = makePlayer(state, want, Math.max(15, rNorm(base, 4)), rInt(16,18), club.id);
    p.pot = clamp(p.skill + rInt(8,18) + bonus + lvl*2, p.skill+5, 99);
    p.reserve = true; p.wage = CFG.YOUTH_WAGE; p.years = 0; p.value = valueFor(p); p.morale = 70;
    club.reserves = club.reserves||[]; club.reserves.push(p.id); out.push(p);
  }
  return out;
}
function youthIntake(state, club){
  const lvl = club.academy||1, yc = youthCoaching(club);
  const n = CFG.ACADEMY_INTAKE[lvl-1] + (yc.extra? 1 : 0);
  const out = youthMake(state, club, n, yc.bonus);
  // keep the best ten
  const rs = reservesOf(state, club).sort((a,b)=>b.pot-a.pot);
  for (const p of rs.slice(CFG.RESERVES_CAP)){ p.club = -1; newsTo(state, club.id, `${p.name} released from the youth team to make room.`, 'info'); }
  club.reserves = rs.slice(0, CFG.RESERVES_CAP).map(p=>p.id);
  if (out.length) newsTo(state, club.id, `Youth intake: ${out.map(p=>`${p.name} (${p.pos}, ${p.age})`).join(', ')}. See the Youth tab.`, 'info');
}
function promoteReserve(state, pid){
  const u = state.clubs[state.userClub]; const p = state.players[pid];
  if (!p || !p.reserve || p.club!==u.id) return 'He is not in your youth team.';
  if (u.players.length>=20) return 'Squad is full (20 max).';
  p.reserve = false; u.reserves = (u.reserves||[]).filter(id=>id!==pid); u.players.push(pid);
  p.wage = Math.max(60, Math.round(wageFor(p.skill)*0.7/5)*5); p.years = 3; p.signedS = state.season; p.signedW = state.week; p.paid = 0; p.contractS = state.season;
  news(state, `${p.name} promoted from the youth team on £${fmt(p.wage)} a week for three years.`, 'transfer');
  return null;
}
function releaseReserve(state, pid){
  const u = state.clubs[state.userClub]; const p = state.players[pid];
  if (!p || !p.reserve || p.club!==u.id) return 'He is not in your youth team.';
  u.reserves = (u.reserves||[]).filter(id=>id!==pid); p.club = -1;
  return null;
}
function reservesSeasonEnd(state){
  for (const c of state.clubs){
    if (!isHuman(state, c.id)){
      // Q44 (Stage Q, Q-d2; John, 23 December 2026, 12:08; MATCHDAY-STAGE-Q-D1-APPROVAL.md, section 5): a youth team left at a club with no
      // human manager grows a year older and leaves at the usual age. No development, no intake, and no random number is drawn.
      if (!c.reserves || !c.reserves.length) continue;
      for (const p of reservesOf(state, c)){ p.age++; p.fitness = 100; p.injury = 0; p.goals = 0; p.apps = 0; p.yellows = 0; p.reds = 0; p.value = valueFor(p); if (p.subApps!==undefined || p.mins!==undefined){ p.subApps = 0; p.mins = 0; }
        if (p.age>CFG.RESERVES_MAX_AGE) p.club = -1; }
      reservesOf(state, c); continue;
    }
    for (const p of reservesOf(state, c)){
      p.age++;
      const room = p.pot - p.skill; const d = room>0? Math.min(room, rInt(0,2) + Math.round(room/8)) : 0;
      p.skill = clamp(p.skill+d, 10, 99); p.fitness = 100; p.injury = 0; p.goals = 0; p.apps = 0; p.yellows = 0; p.reds = 0; p.value = valueFor(p); if (p.subApps!==undefined || p.mins!==undefined){ p.subApps = 0; p.mins = 0; }
      if (p.age>CFG.RESERVES_MAX_AGE){ p.club = -1; newsTo(state, c.id, `${p.name} is too old for the youth team and has left.`, 'info'); }
    }
    reservesOf(state, c);
    youthIntake(state, c);
  }
  if (CFG.QB5E.YOUTH_COACH) for (const c of state.clubs) if (c.youthRec) c.youthRec = [0, 0];   // (the season's record starts again after the intake)
}

// ---------- Contracts, morale, free agents ----------
function clubGames(club){ return Math.max(1, club.matches||0); }
function playerStatus(state, p){
  const c = state.clubs[p.club]; if (!c) return 'free';
  const rank = squadOf(state,c).filter(q=>q.skill>p.skill).length;
  if (rank<3) return 'star';
  const share = p.apps/clubGames(c);
  return share>=0.6? 'regular' : share>=0.3? 'squad' : 'fringe';
}
function contractAsk(state, p){
  const status = playerStatus(state, p);
  const mult = {star:1.3, regular:1.12, squad:1.0, fringe:0.92, free:1.1}[status];
  let ask = wageFor(p.skill)*mult;
  if (p.morale!==undefined){ if (p.morale<40) ask *= 1.15; else if (p.morale>=75) ask *= 0.95; }
  ask *= 1 + 0.05*(p.rebuffs||0);
  if (p.age>=31) ask *= 0.9;
  return Math.max(60, Math.round(ask/5)*5);
}
function wantsYears(p){ return p.age>=31? 1 : p.age>=28? 2 : p.age<=22? 3 : 3; }
function offerContract(state, pid, wage, years){
  const u = state.clubs[state.userClub]; const p = state.players[pid];
  if (!p || p.club!==u.id) return { ok:false, msg:'Not your player.' };
  years = clamp(Math.round(years), 1, 4); wage = Math.round(wage);
  if (!isFinite(wage) || wage<60) return { ok:false, msg:'Offer a real wage.' };
  if (p.requested) return { ok:false, msg:`${p.name} has asked for a transfer. He will not talk about a new deal until he is happier.` };
  if (p.talkedS===state.season && p.talkedW===state.week) return { ok:false, msg:'You have already spoken to him this week.' };
  p.talkedS = state.season; p.talkedW = state.week;
  const ask = contractAsk(state, p);
  const ratio = wage/ask;
  const want = wantsYears(p);
  let acc = ratio>=1? 1 : ratio>=0.92? 0.6 : ratio>=0.85? 0.25 : 0;
  if (p.age>=31 && years>want) acc = Math.min(1, acc+0.15);     // older players like security
  if (p.age<=24 && years>=4 && ratio<1) acc *= 0.6;               // young players will not sign long and cheap
  if (rand()<acc){
    const old = p.wage; p.wage = wage; p.years = years; p.rebuffs = 0; p.contractS = state.season;
    p.morale = clamp((p.morale||60) + (wage>=old? 10 : 4), 0, 100); p.unsettled = null; p.worried = false;
    news(state, `${p.name} signs a new ${years}-year deal at £${fmt(wage)} a week.`, 'transfer');
    return { ok:true, msg:`${p.name} signs for ${years} year${years>1?'s':''} at £${fmt(wage)} a week.` };
  }
  p.rebuffs = (p.rebuffs||0)+1; p.morale = clamp((p.morale||60)-4, 0, 100);
  return { ok:false, msg: ratio<0.85? `${p.name} laughs. He wants about £${fmt(contractAsk(state,p))} a week.` : `${p.name} turns it down. He wants nearer £${fmt(contractAsk(state,p))}.` };
}
function letGo(state, pid, flag){ const p = state.players[pid]; if (p && p.club===state.userClub) p.letGo = !!flag; }
function releasePlayer(state, pid){
  const u = state.clubs[state.userClub]; const p = state.players[pid];
  if (!p || p.club!==u.id) return 'Not your player.';
  if (u.players.length<=14) return 'You cannot go below 14 players.';
  const weeksLeft = Math.max(0, (p.years-1)*CFG.WEEKS + (CFG.WEEKS - state.week));
  const payoff = round500(p.wage*weeksLeft*CFG.RELEASE_PAYOFF);
  if (u.balance - payoff < -overdraftLimit(state, u)) return `Paying off his contract would cost £${fmt(payoff)}. The bank will not wear it.`;
  credit(state, u, -payoff, `Released ${p.name}`);
  removePlayer(state, p, u); toFreeAgents(state, p, u);
  news(state, `${p.name} released. Contract paid off at £${fmt(payoff)}.`, 'transfer');
  return null;
}
function toFreeAgents(state, p, from){
  p.club = -2; p.lastClub = from? from.id : null; p.lastClubName = from? from.name : null; p.listed = null; p.unsettled = null; p.requested = false;
  p.freeS = state.season; p.freeW = state.week; p.years = 0;
  state.freeAgents = state.freeAgents||[]; if (!state.freeAgents.includes(p.id)) state.freeAgents.push(p.id);
}
function freeAgentsList(state){ return (state.freeAgents||[]).map(id=>state.players[id]).filter(p=>p && p.club===-2).sort((a,b)=>b.skill-a.skill); }
function signFreeAgent(state, pid, wage, years){
  const u = state.clubs[state.userClub]; const p = state.players[pid];
  if (!p || p.club!==-2) return { ok:false, msg:'He has gone.' };
  if (u.players.length>=20) return { ok:false, msg:'Squad is full (20 max).' };
  years = clamp(Math.round(years), 1, 4); wage = Math.round(wage);
  const level = CFG.DIV_MEAN[u.div]||60;
  if (p.skill > level+16) return { ok:false, msg:`${p.name} wants to play at a higher level than Division ${u.div}.` };
  const ask = contractAsk(state, p); const fee = Math.max(2000, round500(p.value*0.1));
  if (u.balance - fee < -overdraftLimit(state, u)) return { ok:false, msg:`He wants a £${fmt(fee)} signing-on fee and the bank says no.` };
  const ratio = wage/ask; const acc = ratio>=1? 1 : ratio>=0.9? 0.5 : 0;
  if (rand()>=acc) return { ok:false, msg:`${p.name} wants about £${fmt(ask)} a week.` };
  state.freeAgents = state.freeAgents.filter(id=>id!==pid);
  u.players.push(p.id); p.club = u.id; p.wage = wage; p.years = years; p.paid = fee; p.signedS = state.season; p.signedW = state.week; p.contractS = state.season; p.morale = 65; p.rebuffs = 0;
  credit(state, u, -fee, `Signed ${p.name} (free agent)`);
  news(state, `${p.name} joins on a free: £${fmt(wage)} a week for ${years} year${years>1?'s':''}, £${fmt(fee)} signing-on fee.`, 'transfer');
  return { ok:true, msg:`${p.name} signs.` };
}
function freeAgentWeek(state){
  state.freeAgents = (state.freeAgents||[]).filter(id=>state.players[id] && state.players[id].club===-2);
  // AI clubs pick through the free agents in the first weeks of the season
  if (state.week<=CFG.FREE_AGENT_WEEKS){
    for (const c of state.clubs){
      if (isHuman(state, c.id) || c.players.length>=17) continue;
      if (rand()>0.25) continue;
      const mean = squadOf(state,c).reduce((s,p)=>s+p.skill,0)/Math.max(1,c.players.length);
      const pick1 = freeAgentsList(state).find(p=>p.skill>=mean-6 && p.skill<=mean+10 && p.age<=32);
      if (pick1){ state.freeAgents = state.freeAgents.filter(id=>id!==pick1.id); c.players.push(pick1.id); pick1.club = c.id; pick1.wage = wageFor(pick1.skill); pick1.years = rInt(1,3); pick1.signedS = state.season; pick1.signedW = state.week; pick1.paid = 0; pick1.morale = 65; }
    }
  }
  // the rest drift out of the game
  if (state.week===CFG.FREE_AGENT_WEEKS+1){
    for (const p of freeAgentsList(state)){ if ((p.freeS||state.season)<state.season || (p.freeW||1)<=1) { p.club = -1; } }
    state.freeAgents = state.freeAgents.filter(id=>state.players[id].club===-2);
  }
}
function moraleWeek(state, club, results){
  const sq = squadOf(state, club);
  const played = new Set(); let result = null;
  for (const m of results){
    if (m.home.id!==club.id && m.away.id!==club.id) continue;
    const xi = m.home.id===club.id? m.xiH : m.xiA; for (const x of xi) played.add(x.p.id);
    if (!m.euro){ const won = m.home.id===club.id? m.gH>m.gA : m.gA>m.gH; const lost = m.home.id===club.id? m.gH<m.gA : m.gA<m.gH; result = won?'W':lost?'L':'D'; }
  }
  const skills = sq.map(p=>p.skill).sort((a,b)=>a-b); const median = skills[Math.floor(skills.length/2)]||40;
  for (const p of sq){
    if (p.morale===undefined) p.morale = CFG.MORALE_START;
    let d = 0;
    if (played.has(p.id)) d += 2; else if (available(p) && results.length) d -= (p.skill>=median? 1 : 0.5);
    if (result==='W') d += 1; else if (result==='L') d -= 1;
    if (p.listed!==null) d -= 3;
    if (p.wage < 0.7*wageFor(p.skill) && p.skill>=median) d -= 1;
    if (p.worried) d -= 1;
    if (p.unsettled){ d -= 2; p.unsettled.weeks--; if (p.unsettled.weeks<=0){ p.unsettled = null; d += 5; news(state, `${p.name} has put the ${'interest from elsewhere'} behind him.`, 'info'); } }
    d += CFG.MORALE_REVERT*(55-p.morale);
    p.morale = clamp(p.morale + d, 0, 100);
    if (p.morale<30 && !p.requested){ p.requested = true; news(state, `${p.name} has asked for a transfer.`, 'warn'); }
    if (p.requested && p.morale>=50){ p.requested = false; news(state, `${p.name} has withdrawn his transfer request.`, 'info'); }
  }
  // a bigger club takes an interest in your best player
  if (rand()<CFG.UNSETTLE_CHANCE && sq.length){
    const stars = sq.slice().sort((a,b)=>b.skill-a.skill).slice(0,3).filter(p=>!p.unsettled && p.age<=30);
    const suitors = state.clubs.filter(c=>c.div>=1 && !isHuman(state,c.id) && c.prestige>club.prestige+10 && c.players.length<20);
    if (stars.length && suitors.length){
      const p = pick(stars), c = pick(suitors);
      p.unsettled = { club: c.name, clubId: c.id, weeks: 6 };
      const amount = round500(p.value*(1.4+0.8*rand()));
      state.offers.push({pid:p.id, club:c.id, name:c.name, amount, expires: state.week+2, season: state.season});
      news(state, `${c.name} want ${p.name} and have offered £${fmt(amount)}. He knows, and he is unsettled.`, 'offer');
    }
  }
}
function contractWeek(state, club){
  if (state.week!==CFG.CONTRACT_WINDOW_WEEK) return;
  for (const p of squadOf(state, club)){
    if (p.years<=1 && !p.worried){ p.worried = true; news(state, `${p.name}'s contract is up in the summer. He wants to know where he stands.`, 'warn'); }
  }
}
function expireContracts(state){
  for (const c of state.clubs){
    if (c.div===0 && !isHuman(state, c.id)){ for (const p of squadOf(state,c)){ p.years = Math.max(1, p.years-1); if (p.years===1 && rand()<0.5){ p.years = rInt(2,4); p.wage = wageFor(p.skill); } } continue; }
    const human = isHuman(state, c.id);
    const sq = squadOf(state,c).slice().sort((a,b)=>b.skill-a.skill);
    sq.forEach((p,i)=>{
      if (p.years<=1){
        if (!human){
          const keep = i<13? 0.97 : p.age>=32? 0.5 : 0.75;
          if (rand()<keep){ p.years = rInt(1,4); p.wage = Math.round(wageFor(p.skill)*(0.9+0.2*rand())/5)*5; }
          else { removePlayer(state, p, c); toFreeAgents(state, p, c); }
        } else if (p.letGo){
          removePlayer(state, p, c); toFreeAgents(state, p, c);
          newsTo(state, c.id, `${p.name}'s contract has run out. He leaves on a free.`, 'info');
        } else {
          // no decision made: the assistant manager offers the going rate plus a lazy tax; the player decides
          const ask = Math.round(contractAsk(state, p)*1.1/5)*5;
          const level = CFG.DIV_MEAN[c.div]||60;
          const stays = !p.requested && (p.morale||60)>=40 && p.skill<=level+16 && p.age<34;
          if (stays){ p.wage = ask; p.years = wantsYears(p); p.worried = false; p.contractS = state.season; newsTo(state, c.id, `${p.name} re-signs for ${p.years} year${p.years>1?'s':''} at £${fmt(ask)} a week. You could have done better by talking to him earlier.`, 'warn'); }
          else { removePlayer(state, p, c); toFreeAgents(state, p, c); newsTo(state, c.id, `${p.name}'s contract has run out and he has turned down a new one. He leaves on a free.`, 'warn'); }
        }
      } else { p.years--; p.worried = false; }
    });
  }
  // free agents who have waited a whole season go, and the pool is trimmed to the best
  for (const p of freeAgentsList(state)) if ((p.freeS||0) < state.season) p.club = -1;
  state.freeAgents = (state.freeAgents||[]).filter(id=>state.players[id] && state.players[id].club===-2);
  const keepIds = freeAgentsList(state).slice(0, CFG.FREE_AGENT_CAP).map(p=>p.id);
  for (const id of state.freeAgents) if (!keepIds.includes(id)) state.players[id].club = -1;
  state.freeAgents = keepIds;
}

// ---------- Training and ground ----------
function trainingWeek(state, club){
  academyWeek(state, club);
  const t = CFG.TRAIN[club.training]; const coach = CFG.COACH_MULT[club.staff.coach];
  if (CFG.TRAINING.on && club.priority!=null && !priorityOf(state, club)) delete club.priority;   // he has been sold, released, retired or sent to the reserves
  retrainWeek(state, club);                     // a week of the priority player's course, if he is learning a position
  const share = trainingShare(state, club);   // null unless a focus or a priority player is set
  for (const p of reservesOf(state, club)){
    if (p.skill>=p.pot) continue;
    if (rand() < CFG.TRAIN_BASE*CFG.YOUTH_DEV[club.staff.youth||0]*0.8){ p.skill++; p.value = valueFor(p); }
  }
  for (const p of squadOf(state, club)){
    if (p.injury>0) continue;
    if (t.inj>0 && rand()<t.inj){ p.injury = Math.max(1, Math.round(rInt(1,4)*CFG.PHYSIO_INJ_LEN[club.staff.physio])); news(state, `${p.name} picked up a knock in training, out ${p.injury} week${p.injury>1?'s':''}.`, 'injury'); continue; }
    if (p.age>=30 || p.skill>=p.pot) continue;
    if (rand() < (share? share(p) : CFG.TRAIN_BASE*coach*t.gain)){ p.skill++; p.value = valueFor(p); logTraining(state, club, p); if (rand()<0.35) news(state, `${p.name} is coming on in training. Skill now ${p.skill}.`, 'info'); }
  }
}
function groundWeek(state, club, results){
  club.safety = Math.max(0, club.safety - CFG.SAFETY_DECAY);
  if (club.build){
    club.build.weeksLeft--;
    if (club.build.weeksLeft<=0){ club.capacity += club.build.seats; news(state, `The new stand is open. Capacity is now ${fmt(club.capacity)}.`, 'info'); club.build = null; }
  }
  const m = results.find(x=>x.home.id===club.id && !x.neutral);
  if (m && club.safety < CFG.CROWD_TROUBLE_BELOW){
    const chance = (CFG.CROWD_TROUBLE_BELOW - club.safety)/200;
    if (rand()<chance){
      const fine = round500(m.att*2);
      credit(state, club, -fine, 'Crowd trouble fine');
      club.safety = Math.max(0, club.safety-3);
      club.confidence = clamp(club.confidence-3, 0, 100);
      news(state, `Crowd trouble at the ${m.away.short} game. The FA fine you £${fmt(fine)} and want the ground sorted out.`, 'warn');
    }
  }
  if (club.safety < CFG.SAFETY_RESTRICT_BELOW && state.week%6===0) news(state, 'Your ground is a safety risk. Capacity is restricted until you spend on it.', 'warn');
}
function setStaff(state, role, tier){ const u = state.clubs[state.userClub]; if (['coach','physio','scout','youth'].includes(role) && tier>=0 && tier<=3){ if (CFG.QB5E.STAFF_WEEK && tier!==(u.staff[role]||0)){ const p = u.staffPaid || (u.staffPaid = Object.assign({}, staffGradesThisWeek(u))); p[role] = Math.max(p[role]||0, tier, u.staff[role]||0); } u.staff[role] = tier; } }
function setTraining(state, level){ if (CFG.TRAIN[level]) state.clubs[state.userClub].training = level; }
// ---- training focus and the priority player. Both are optional fields on the club; a club without them trains as it always has.
const FOCUS_KEYS = ['GK', 'DEF', 'MID', 'FWD'];
function focusOf(club){ return CFG.TRAINING.on && club && FOCUS_KEYS.includes(club.focus)? club.focus : null; }
function priorityOf(state, club){ if (!CFG.TRAINING.on || !club || club.priority==null) return null; const p = state.players[club.priority]; return p && p.club===club.id && !p.reserve && club.players.includes(p.id)? p : null; }
function setFocus(state, group){ const c = state.clubs[state.userClub]; if (!c) return; if (FOCUS_KEYS.includes(group)) c.focus = group; else delete c.focus; }
function setPriority(state, playerId){ const c = state.clubs[state.userClub]; if (!c) return; delete c.retrain;   /* extra coaching, or nobody: either way the place is not used for learning */ const p = playerId==null? null : state.players[playerId]; if (p && p.club===c.id && !p.reserve && c.players.includes(p.id)) c.priority = p.id; else delete c.priority; }
// ---- position retraining (slice 3a). club.retrain is the position the priority player is learning (absent: extra coaching).
// p.learn = { to, done } is a man's unfinished course, kept on him if he is taken off it; p.pos2 is the position he has learned.
const OUTFIELD = ['DEF', 'MID', 'FWD'];
function retrainKind(p, to){ return posPenalty(p.pos, to)===0.85? 'near' : 'far'; }
// may this man learn this position: an outfield player, another outfield position, not his own and not one he already has
function canLearn(p, to){ return !!p && OUTFIELD.includes(p.pos) && OUTFIELD.includes(to) && to!==p.pos && to!==p.pos2; }
function retrainPace(club, p){ const R = CFG.RETRAIN; return R.COACH[club.staff.coach]*R.AGE.find(a => p.age<=a[0])[1]*R.PACE[club.training]; }
// the priority player and what he is learning, or null if his place is used for coaching (or there is nobody in it)
function learnerOf(state, club){
  if (!CFG.RETRAIN.on || !club || !club.retrain) return null; const p = priorityOf(state, club); if (!p || !canLearn(p, club.retrain)) return null;
  const to = club.retrain, kind = retrainKind(p, to), need = CFG.RETRAIN.WORK[kind], done = p.learn && p.learn.to===to? p.learn.done : 0, pace = retrainPace(club, p);
  return { p, to, kind, need, done, pace, weeksLeft: Math.max(0, Math.ceil((need-done)/pace - 1e-9)), working: !(p.injury>0) && p.fitness>=CFG.TRAINING.FIT_MIN }; }
function coachedOf(state, club){ const p = priorityOf(state, club); return p && !learnerOf(state, club)? p : null; }
// how long a course would take this man from nothing, at today's coach, age and intensity (for the screens)
function retrainWeeks(club, p, to){ return canLearn(p, to)? Math.ceil(CFG.RETRAIN.WORK[retrainKind(p, to)]/retrainPace(club, p) - 1e-9) : null; }
// Put a man in the priority place to learn a position. A different unfinished course of his is abandoned: one course at a time,
// and work is kept only towards the position it was done for. A position he has already learned stays his until the new one is
// finished, and is then replaced. Refused (and nothing changed) for a goalkeeper, for his own position and for one he has.
function setRetrain(state, playerId, to){
  const c = state.clubs[state.userClub]; if (!c || !CFG.RETRAIN.on) return false; const p = state.players[playerId];
  if (!p || p.club!==c.id || p.reserve || !c.players.includes(p.id) || !canLearn(p, to)) return false;
  c.priority = p.id; c.retrain = to; if (p.learn && p.learn.to!==to) delete p.learn; return true; }
// one week of the course, for a manager's club. No random number is drawn. Returns the man if he finished this week.
function retrainWeek(state, club){
  if (!CFG.RETRAIN.on || !club.retrain) return null;
  const L = learnerOf(state, club); if (!L){ delete club.retrain; return null; }   // nobody in the place, or the course no longer makes sense
  if (!L.working) return null;                                                     // injured, or rested under 70 fitness: the week does not count
  const done = L.done + L.pace;
  if (done >= L.need - 1e-9){ const p = L.p, had = p.pos2; p.pos2 = L.to; delete p.learn; delete club.retrain; delete club.priority;
    news(state, `${p.name} can now play in ${POS_WORD[L.to]}${had? ' (and no longer in '+POS_WORD[had]+')' : ''}. His place with the coach is free.`, 'good'); return p; }
  L.p.learn = { to: L.to, done, w: learnWeeks(L.p.learn && L.p.learn.to===L.to? L.p.learn : null)+1 }; return null; }   // done: the work, which decides; w: the weeks he really worked, for the screens
const POS_WORD = { DEF: 'defence', MID: 'midfield', FWD: 'attack' };
function learnWeeks(l){ return l? (l.w!==undefined? l.w : Math.round(l.done)) : 0; }
// ---- for the screens (slice 3b): everything about a man's second position and his course, read without changing anything.
// pos2/as2: what he has learned and what it is worth. learning: the position the coach is teaching him now. paused: why this
// week does not count ('injured', 'tired'), or null. kept: an unfinished course of his that is not running (its weeks are kept).
// options: each position he could learn: weeks (the whole course from nothing at today's pace), done (weeks he really worked
// towards it), left (weeks to go at today's pace), share (of the work done), as (what it will be worth), current, and what
// choosing it would cost: loses (weeks of work towards another position, discarded) and replaces (a learned position, replaced
// when the course is finished).
function retrainInfo(state, club, p){
  if (!CFG.RETRAIN.on || !club || !p) return null; const R = CFG.RETRAIN, L = learnerOf(state, club), mine = L && L.p===p? L : null;
  const options = OUTFIELD.filter(to => canLearn(p, to)).map(to => { const kind = retrainKind(p, to), need = R.WORK[kind], pace = retrainPace(club, p), has = p.learn && p.learn.to===to? p.learn : null, done = has? has.done : 0;
    return { to, kind, as: R.AS[kind], weeks: Math.ceil(need/pace - 1e-9), done: learnWeeks(has), left: Math.max(0, Math.ceil((need-done)/pace - 1e-9)), share: done/need, current: !!mine && mine.to===to,
      loses: p.learn && p.learn.to!==to && learnWeeks(p.learn)>0? { to: p.learn.to, weeks: learnWeeks(p.learn) } : null, replaces: p.pos2 && p.pos2!==to? p.pos2 : null }; });
  return { pos2: p.pos2 && OUTFIELD.includes(p.pos) && OUTFIELD.includes(p.pos2)? p.pos2 : null, as2: p.pos2? slotWorth(p, p.pos2) : null, learning: mine? mine.to : null, paused: mine && !mine.working? (p.injury>0? 'injured' : 'tired') : null,
    kept: !mine && p.learn && learnWeeks(p.learn)>0 && canLearn(p, p.learn.to)? { to: p.learn.to, weeks: learnWeeks(p.learn) } : null, options }; }
function canImprove(p){ return !(p.injury>0) && p.age<30 && p.skill<p.pot; }   // who weekly training can do anything for
// each man's chance of a point this week when a focus or a priority player is set; null when neither is, and the old line applies
function trainingShare(state, club){
  const T = CFG.TRAINING, focus = focusOf(club), pri = coachedOf(state, club); if (!focus && !pri) return null;   // (a priority player who is learning a position is coached as an ordinary member of the squad)
  const base = CFG.TRAIN_BASE*CFG.COACH_MULT[club.staff.coach]*CFG.TRAIN[club.training].gain;
  const m = p => (focus && p.pos===focus? T.FOCUS[focus] : 1)*(pri && p.id===pri.id && p.fitness>=T.FIT_MIN? T.PRIORITY : 1);   // the multiple a favoured man is meant to have
  let n = 0, fav = 0, sum = 0; for (const p of squadOf(state, club)) if (canImprove(p)){ n++; const x = m(p); if (x>1){ fav++; sum += x; } }
  const total = n*(focus? 1-T.COST : 1), rest = n-fav;   // the squad's whole attention this week, in men's worth, and how many must share what the favoured leave
  let other = rest>0? (total-sum)/rest : 0, scale = 1;
  if (fav>0 && (rest===0 || other<T.FLOOR)){ other = rest>0? T.FLOOR : 0; scale = (total-other*rest)/sum; }
  return p => { const x = m(p); return Math.min(T.CAP, base*(x>1? x*scale : other)); }; }
// ---- for the screens (slice 2): why extra coaching would do nothing for a man, and the record of what training has really given
// 'age' and 'potential' are for good; 'injured' and 'tired' pass. null: he can be coached.
function coachingNote(p){ return p.age>=28? 'age' : p.skill>=p.pot? 'potential' : p.injury>0? 'injured' : p.fitness<CFG.TRAINING.FIT_MIN? 'tired' : null; }
function focusCount(state, club, group){ return squadOf(state, club).filter(p => p.pos===group && canImprove(p)).length; }
function resetTraining(state){ const c = state.clubs[state.userClub]; if (!c) return; c.training = 'normal'; delete c.focus; delete c.priority; delete c.retrain; }
// Every point of skill gained in weekly training is written down as it happens: by player and by position group, for this season,
// with last season's totals kept beside it. It is a record only. Nothing reads it to decide anything, and no random number is drawn
// for it, so a game plays exactly the same with or without it. (With the new rules switched off nothing is written at all.)
function logTraining(state, club, p){
  if (!CFG.TRAINING.on) return; let L = club.trainLog;
  if (!L || L.s!==state.season){ const prev = L && L.s===state.season-1? { s: L.s, pos: L.pos, n: L.n } : null; L = club.trainLog = { s: state.season, g: {}, pos: { GK: 0, DEF: 0, MID: 0, FWD: 0 }, n: 0 }; if (prev) L.prev = prev; }
  L.g[p.id] = (L.g[p.id]||0)+1; L.pos[p.pos] = (L.pos[p.pos]||0)+1; L.n++; }
// what the record says, read without changing it: this season's gains, and last season's totals if they are known
function trainingRecord(state, club){
  const none = () => ({ g: {}, pos: { GK: 0, DEF: 0, MID: 0, FWD: 0 }, n: 0 }), L = club && CFG.TRAINING.on? club.trainLog : null;
  if (!L) return { now: none(), last: null };
  if (L.s===state.season) return { now: { g: L.g, pos: L.pos, n: L.n }, last: L.prev && L.prev.s===state.season-1? L.prev : null };
  return { now: none(), last: L.s===state.season-1? { s: L.s, pos: L.pos, n: L.n } : null }; }
function trainingChance(state, club, p){ if (!canImprove(p)) return 0; const share = trainingShare(state, club); return share? share(p) : CFG.TRAIN_BASE*CFG.COACH_MULT[club.staff.coach]*CFG.TRAIN[club.training].gain; }
function buildCost(seats){ return seats*CFG.SEAT_COST; }
function startBuild(state, seats){
  const u = state.clubs[state.userClub]; const cost = buildCost(seats);
  if (u.build) return 'Builders are already in.';
  if (u.balance - cost < -overdraftLimit(state, u)) return 'The bank will not fund that.';
  credit(state, u, -cost, `New ${fmt(seats)}-seat stand`); u.build = { seats, weeksLeft: CFG.BUILD_WEEKS };
  news(state, `Work starts on a ${fmt(seats)}-seat stand. Ready in ${CFG.BUILD_WEEKS} weeks.`, 'info');
  return null;
}
function safetyCost(club, points){ return Math.max(5000, round500(club.capacity*(CFG.QB5E.SAFETY? CFG.SAFETY_QB5E.COST_PER_SEAT : CFG.SAFETY_COST_PER_SEAT)*points)); }   // (the £5,000 least and the rounding to £500 as before)
function improveSafety(state, points){
  const u = state.clubs[state.userClub]; const cost = safetyCost(u, points);
  if (u.safety>=100) return 'The ground is as safe as it gets.';
  if (u.balance - cost < -overdraftLimit(state, u)) return 'The bank will not fund that.';
  credit(state, u, -cost, 'Ground safety work'); u.safety = Math.min(100, u.safety+points);
  return null;
}
const ledgerKeep = () => CFG.LEDGER_KEEP[CFG.QB5E.LEDGER? 1 : 0];
// Q-b5e: the one-time changes to a game made before a rule existed, each made once and marked in state.qb5e so that loading the
// game again cannot make it twice. A new game is marked at once, with nothing to change. With a rule's switch off nothing is
// written for it.
function qb5eMigrate(state, fresh){
  const Q = CFG.QB5E; if (!Q.LEDGER && !Q.YOUTH_COACH) return;   // (the staff wage rule needs nothing changed in an older game)
  const done = state.qb5e || (state.qb5e = {});
  if (Q.LEDGER && !done.ledger){
    // UI17: a game whose ledger had already reached the old limit of 200 has lost its earlier movements. Mark it, so that the
    // statement does not take the higher limit for a complete record (MATCHDAY-STAGE-Q-B5E-PLAN.md, 4.1).
    if (!fresh) for (const c of state.clubs) if (c.ledger && c.ledger.length >= CFG.LEDGER_KEEP[0]) c.ledgerCut = 1;
    done.ledger = 1;
  }
  if (Q.YOUTH_COACH && !done.youth){
    // UI21: a game from before the rule has no record of the season's youth coaching. Once, when it is first loaded, the weeks
    // already settled this season are counted at the grade of youth coach employed at that moment (what the old rule assumed in
    // any case). Nothing is charged. Marked in state.qb5e, so loading again or changing staff never makes it again.
    if (!fresh){ const w = Math.max(0, (state.week||1) - 1); for (const c of state.clubs) if (c.div>0 && !c.youthRec) c.youthRec = [(c.staff && c.staff.youth||0)*w, w]; }
    done.youth = 1;
  }
}
function canSeePot(state, p){
  const u = state.clubs[state.userClub]; const scout = u.staff.scout;
  if (p.club===u.id) return scout>=1;
  if (state.transferList.some(t=>t.pid===p.id)) return scout>=2;
  if ((state.scoutReport||[]).includes(p.id)) return scout>=2;
  return scout>=3;
}
const SCOUT_REACH = [0, 1, 4, 4];      // divisions either side of yours the scout will cover
const SCOUT_RESULTS = [5, 10, 20, 40];
function scoutSearch(state, brief){
  const u = state.clubs[state.userClub]; const tier = u.staff.scout;
  const reach = SCOUT_REACH[tier];
  const out = [];
  for (const c of state.clubs){
    if (c.id===u.id || Math.abs(c.div-u.div)>reach) continue;
    if (c.div===0 && tier<3) continue;
    for (const id of c.players){
      const p = state.players[id];
      if (brief.pos && brief.pos!=='ANY' && p.pos!==brief.pos) continue;
      if (brief.ageMin!==undefined && p.age<brief.ageMin) continue;
      if (brief.ageMax!==undefined && p.age>brief.ageMax) continue;
      if (brief.minSkill && p.skill<brief.minSkill) continue;
      if (brief.maxValue && p.value>brief.maxValue) continue;
      out.push(p);
    }
  }
  out.sort((a,b)=>b.skill-a.skill || a.age-b.age || a.value-b.value);
  let list;
  if (!CFG.QB5E.SEARCH) list = tier===0? shuffle(out).slice(0, SCOUT_RESULTS[0]).sort((a,b)=>b.skill-a.skill) : out.slice(0, SCOUT_RESULTS[tier]);
  else if (tier===0){
    // Q33 (Q-b5e): a useless scout's five are the five who fit with the lowest "noticed this week" number, worked out from the game,
    // the season, the week, the searching club and the player. No random number of the game's is drawn, so a search no longer moves
    // later results; the same brief in the same week gives the same five, after a reload too, and a change of brief that leaves the
    // same players fitting gives the same five.
    const h = subsStr(String(state.gameId || state.seed || '')), key = p => subsU(h, state.season, state.week, u.id, p.id);
    list = out.map(p=>({ p, k: key(p) })).sort((a,b)=>a.k-b.k || a.p.id-b.p.id).slice(0, SCOUT_RESULTS[0]).map(x=>x.p).sort((a,b)=>b.skill-a.skill || a.age-b.age || a.value-b.value);
  }
  else list = tier===3? out : out.slice(0, SCOUT_RESULTS[tier]);   // UI13: an excellent scout brings back every match (the screen shows 40 to a page)
  // The stored report, which lets a good scout see potential, keeps at most the 40 names of today (Q-b5e plan, 4.2).
  state.scoutReport = list.slice(0, SCOUT_RESULTS[3]).map(p=>p.id);
  return { list, total: out.length, tier };
}

// ---------- Sponsors, season tickets, loans, events ----------
function sponsorBase(state, club){ const exp = expectedPos(state, club); return round500(CFG.SPONSOR_BASE[club.div]*(0.7 + 0.6*(16-exp)/15)); }
function sponsorOffers(state, club){
  const base = sponsorBase(state, club);
  const pool = club.div<=2? SPONSORS_NATIONAL : SPONSORS_LOCAL;
  const names = shuffle(pool.slice()).slice(0,3);
  return [
    { type:'safe', name:names[0], amount: base },
    { type:'perwin', name:names[1], perWin: round500(base/12) },
    { type:'bold', name:names[2], amount: round500(base*1.6), clawback: round500(base*1.3) },
  ];
}
function seasonTicketForecast(state, club, mult){
  const price = Math.round(ticketOf(club)*mult);
  const ratio = mult/15;
  const takeup = ratio<=0.53? 0.9 : ratio<=0.67? 0.7 : ratio<=0.8? 0.45 : 0.15;
  const last = club.history.length? club.history[club.history.length-1] : null;
  let form = 1;
  if (last){ form *= 1 + 0.3*(8.5-last.pos)/16; if (last.div>club.div) form *= 1.2; if (last.div<club.div) form *= 0.85; }
  const base = club.capacity*CFG.FILL[club.div]*0.5*form;
  const sold = Math.min(Math.round(base*takeup/10)*10, Math.round(club.capacity*0.6));
  return { mult, price, sold, income: sold*price };
}
function openPreseason(state){
  const club = state.clubs[state.userClub];
  state.preseason = { pending:true, offers: sponsorOffers(state, club), sponsorDone:false, ticketsDone:false };
  state.sponsor = null; state.seasonTicket = null;
}
function chooseSponsor(state, idx){
  const ps = state.preseason; if (!ps || ps.sponsorDone) return 'Already signed.';
  const o = ps.offers[idx]; if (!o) return 'No such offer.';
  const u = state.clubs[state.userClub];
  state.sponsor = Object.assign({}, o);
  if (o.type!=='perwin') credit(state, u, o.amount, `${o.name} sponsorship`);
  ps.sponsorDone = true; if (ps.ticketsDone) ps.pending = false;
  news(state, `${o.name} are the new shirt sponsor.`, 'info');
  return null;
}
function setSeasonTickets(state, mult){
  const ps = state.preseason; if (!ps || ps.ticketsDone) return 'Season tickets have already gone on sale.';
  const u = state.clubs[state.userClub];
  const f = seasonTicketForecast(state, u, mult);
  state.seasonTicket = { price: f.price, sold: f.sold, mult };
  credit(state, u, f.income, 'Season tickets');
  ps.ticketsDone = true; if (ps.sponsorDone) ps.pending = false;
  news(state, `${fmt(f.sold)} season tickets sold at £${f.price}.`, 'info');
  return null;
}
function applyPreseasonDefaults(state){
  const ps = state.preseason;
  if (!ps.sponsorDone) chooseSponsor(state, 0);
  if (!ps.ticketsDone) setSeasonTickets(state, 12);
  ps.pending = false;
}
function loanMax(state, club){ return 2*overdraftLimit(state, club); }
function takeLoan(state, amount){
  const u = state.clubs[state.userClub];
  if (state.loan) return 'You already have a loan. Pay it off first.';
  if (amount<=0) return 'Borrow something or nothing.';
  amount = Math.min(Math.round(amount), loanMax(state, u));
  const weekly = Math.round(amount*(1+CFG.LOAN_RATE)/CFG.LOAN_WEEKS);
  state.loan = { amount, weekly, weeksLeft: CFG.LOAN_WEEKS };
  credit(state, u, amount, 'Bank loan');
  news(state, `The bank lend you £${fmt(amount)}, repaid at £${fmt(weekly)} a week over ${CFG.LOAN_WEEKS} weeks.`, 'info');
  return null;
}
function repayLoan(state){
  const u = state.clubs[state.userClub]; const l = state.loan; if (!l) return 'No loan to repay.';
  const due = round500(l.weekly*l.weeksLeft*0.95);
  if (u.balance - due < -overdraftLimit(state, u)) return 'You cannot cover that.';
  credit(state, u, -due, 'Loan settled early'); state.loan = null;
  return null;
}
function loanWeek(state, club){
  const l = state.loan; if (!l) return;
  credit(state, club, -l.weekly, 'Loan repayment'); l.weeksLeft--;
  if (l.weeksLeft<=0){ state.loan = null; news(state, 'The bank loan is paid off.', 'info'); }
}
function eventsWeek(state, club, results){
  const em = results.find(x=>x.euro && x.home.id===club.id && !x.euro.final);
  if (em && rand()<0.5){ const amount = round500(CFG.EVENT_TV[club.div]*2); credit(state, club, amount, 'European television fee'); news(state, `The ${em.away.short} tie was shown live. Television money: £${fmt(amount)}.`, 'info'); }
  const m = results.find(x=>!x.euro && (x.home.id===club.id||x.away.id===club.id));
  const home = m && m.home.id===club.id && !m.neutral;
  // television
  if (home){
    let chance = 0.04 + (club.div===1? 0.1 : club.div===2? 0.04 : 0) + (m.cup!==undefined && m.cup>=2? 0.15 : 0);
    if (rand()<chance){
      const amount = round500(CFG.EVENT_TV[club.div]*(m.cup!==undefined? 1.5 : 1));
      credit(state, club, amount, 'Television fee');
      news(state, `The cameras were at the ${m.away.short} game. Television money: £${fmt(amount)}.`, 'info');
    }
  }
  // giant-killing bonus
  if (m && m.cup!==undefined){
    const opp = m.home.id===club.id? m.away : m.home;
    const won = (m.home.id===club.id && (m.gH>m.gA||m.extra==='pens-H')) || (m.away.id===club.id && (m.gA>m.gH||m.extra==='pens-A'));
    if (won && opp.div<=club.div-2){ const bonus = round500(CFG.TV[club.div]*0.15); credit(state, club, bonus, "Chairman's bonus"); news(state, `The chairman is beside himself after the ${opp.short} result and has found £${fmt(bonus)} for you.`, 'info'); }
  }
  // bruising match
  if (m && rand()<0.015){
    const xi = m.home.id===club.id? m.xiH : m.xiA;
    const victims = shuffle(xi.filter(x=>x.p.injury===0).slice()).slice(0,2);
    for (const x of victims){ x.p.injury = Math.max(1, Math.round(rInt(1,4)*CFG.PHYSIO_INJ_LEN[club.staff.physio])); }
    if (victims.length) news(state, `A bruising game. ${victims.map(x=>x.p.name).join(' and ')} limped off and will miss ${victims.map(x=>x.p.injury).join(' and ')} weeks.`, 'injury');
  }
  // the ground bites back
  if (rand()<0.015){
    const bill = round500(club.capacity*(0.5+rand()));
    credit(state, club, -bill, pick(['Floodlight repairs','Roof repairs','Drainage work','Turnstile repairs']));
    news(state, `${club.ledger[club.ledger.length-1].label} at the ground: £${fmt(bill)}.`, 'warn');
  }
}

// ---------- Top scorers ----------
function topScorers(state, div, n=10){
  const out = [];
  for (const c of state.clubs){ if (div && c.div!==div) continue; for (const id of c.players){ const p = state.players[id]; if (p.goals>0) out.push(p); } }
  out.sort((a,b)=>b.goals-a.goals || a.apps-b.apps || a.name.localeCompare(b.name));
  return out.slice(0, n);
}

// ---------- Renaming ----------
function cleanName(v, max){ return String(v||'').replace(/\s+/g,' ').trim().slice(0,max); }
function renameClub(state, name, short){
  const u = state.clubs[state.userClub];
  name = cleanName(name, 28); short = cleanName(short, 12) || name.slice(0,12);
  if (name.length<2) return 'The club needs a name.';
  const old = u.name; u.name = name; u.short = short;
  if (old!==name) newsAll(state, `${old} will now be known as ${name}.`, 'info');
  return null;
}
function renameAnyClub(state, clubId, name, short){
  const c = state.clubs[clubId]; if (!c) return 'No such club.';
  const hm = managerOf(state, clubId); if (hm && clubId!==state.userClub) return `${hm.managerName} manages that club. Only they can rename it.`;
  name = cleanName(name, 28); short = cleanName(short, 12) || name.slice(0,12);
  if (name.length<2) return 'The club needs a name.';
  const old = c.name; c.name = name; c.short = short;
  if (old!==name) newsAll(state, `${old} will now be known as ${name}.`, 'info');
  return null;
}
function renamePlayer(state, pid, name){
  const p = state.players[pid];
  if (!p || p.club!==state.userClub) return 'You can only rename your own players.';
  name = cleanName(name, 24);
  if (name.length<2) return 'He needs a name.';
  const old = p.name; p.name = name;
  news(state, `${old} is now registered as ${name}.`, 'info');
  return null;
}

// ---------- Careers: sackings, resignations, job offers ----------
// Q42 (Stage Q, Q-d1; John, 23 December 2026; MATCHDAY-STAGE-Q-D1-REVIEW.md, section 2): two human managers never run one club.
// Both look only at the OTHER managers still in the game, so a single-player game never meets them:
//   heldByAnother     another manager is at the club
//   offeredToAnother  another manager holds an offer from it, whenever it was made: after a sacking, and (jobs) a job offer
function heldByAnother(state, clubId){ const me = state.managers[state.cur]; return state.managers.some(m=>!m.retired && m!==me && m.userClub===clubId); }
function offeredToAnother(state, clubId, jobs=true){ const me = state.managers[state.cur]; return state.managers.some(m=>!m.retired && m!==me && (m.sackOffer===clubId || (jobs && m.jobOffer===clubId))); }
function bottomClub(state){
  const tb = tableFor(state, 4).filter(c=>!isHuman(state, c.id));
  // the lowest computer club, as always, passing over one already offered to another manager (Q42); eight managers can leave a
  // division of sixteen without a club free of job offers too, and then only the sacking offers are passed over
  let free = tb.filter(c=>!offeredToAnother(state, c.id)); if (!free.length) free = tb.filter(c=>!offeredToAnother(state, c.id, false)); if (!free.length) free = tb;
  return free[free.length-1].id;
}
function moveManager(state, clubId, recovering){
  if (heldByAnother(state, clubId)) return;   // (Q42: the last guard; the callers have already checked)
  const old = state.clubs[state.userClub];
  { const cr = careerOf(state.managers[state.cur]); const last = cr.clubs[cr.clubs.length-1]; if (last && last.id===old.id) last.to = state.season; }
  old.xi = null; if (!recovering) for (const p of squadOf(state,old)) p.listed = null;   // (Q49: when a second manager leaves a club another still runs, that manager's players stay listed)
  if (old.players.length<16 && !state.managers.some(m=>!m.retired && m!==state.managers[state.cur] && m.userClub===old.id)) youthFill(state, old, 16);
  const c = state.clubs[clubId];
  state.userClub = c.id; c.confidence = CFG.CONF_START; c.overdraftWeeks = 0; c.ledger = []; if (c.ledgerCut) delete c.ledgerCut; c.xi = null; c.training = 'normal'; delete c.focus; delete c.priority; delete c.retrain; delete c.trainLog;
  state.offers = []; state.loan = null; state.jobOffer = null; state.sackOffer = null; state.gameOver = null;
  if (state.preseason && state.preseason.pending){ state.preseason.offers = sponsorOffers(state, c); state.sponsor = null; state.seasonTicket = null; }
  else { state.sponsor = null; state.seasonTicket = null; }
  transferWeek(state);
}
function takeSackOffer(state){
  const id = state.sackOffer; if (id===null || id===undefined) return 'No offer on the table.';
  const c = state.clubs[id];
  if (heldByAnother(state, id)){ state.sackOffer = bottomClub(state); return `${c.name} have appointed someone else. ${state.clubs[state.sackOffer].name} will take you.`; }   // (Q42)
  moveManager(state, id);
  news(state, `You start again at ${c.name}, bottom of Division 4. The only way is up. Probably.`, 'job');
  return null;
}
function resign(state){
  const u = state.clubs[state.userClub];
  state.gameOver = `You resigned from ${u.name}.`;
  state.sackOffer = bottomClub(state);
}
// the club that offers a job: picked as always; only if another manager already holds an offer from it is another picked, from those
// nobody has been offered (Q42). A game in which that never happens draws the same numbers and makes the same offers as before.
function jobClub(state, cands){
  const c = pick(cands); if (!offeredToAnother(state, c.id)) return c;
  const free = cands.filter(x=>!offeredToAnother(state, x.id)); return free.length? pick(free) : null;
}
function midSeasonJobs(state, user){
  if (![12,21,30].includes(state.week) || state.jobOffer!==null || state.gameOver) return;
  updatePositions(state);
  const exp = expectedPos(state, user);
  const cupRun = ['lc','fa'].some(k=>!user.cup[k].out && user.cup[k].round>=3);
  if (!(user.leaguePos <= exp-4 || cupRun) || rand()>0.3) return;
  const cands = state.clubs.filter(c=>c.div>=1 && !isHuman(state, c.id) && c.prestige>user.prestige+8 && c.prestige<=user.prestige+24);
  if (!cands.length) return;
  const c = jobClub(state, cands); if (!c) return;
  state.jobOffer = c.id; state.jobOfferExpires = state.week+2;
  news(state, `${c.name} have sacked their manager and want to talk to you. Decide within two weeks.`, 'job');
}

// ---------- Transfers ----------
function transferWeek(state){
  const user = state.clubs[state.userClub];
  // refresh transfer list: 8 fringe players from nearby divisions
  const pool = [];
  for (const c of state.clubs){
    if (isHuman(state, c.id) || c.div===0 || Math.abs(c.div-user.div)>1 || c.players.length<15) continue;
    const sq = squadOf(state,c).slice().sort((a,b)=>b.skill-a.skill);
    for (const p of sq.slice(8)) pool.push(p);
  }
  shuffle(pool);
  const n = CFG.SCOUT_LIST[user.staff.scout];
  let list = pool.slice(0, n);
  if (user.staff.scout>=2){
    // a good scout finds a couple of young players with something about them
    const gems = pool.filter(p=>p.age<=23 && p.pot-p.skill>=10 && !list.includes(p)).slice(0, user.staff.scout>=3? 3 : 2);
    list = gems.concat(list).slice(0, n);
  }
  state.transferList = list.map(p=>({pid:p.id, price: round500(p.value*(0.9+0.2*rand()))}));
  // offers for listed players
  state.offers = state.offers.filter(o=>o.expires>state.week && o.season===state.season);
  for (const p of squadOf(state,user)){
    if (p.listed===null && !p.requested) continue;
    const askRatio = p.listed===null? 1 : p.listed/Math.max(p.value,1);
    const chance = askRatio<=1? 0.35 : askRatio<=1.3? 0.2 : 0.08;
    if (rand()<chance){
      const buyers = state.clubs.filter(c=>!isHuman(state, c.id) && c.div<=Math.min(4,user.div+1) && c.players.length<20);
      if (!buyers.length) continue;
      const buyer = pick(buyers);
      const amount = round500(Math.min(p.listed===null? p.value*1.1 : p.listed, p.value*(0.85+0.3*rand())));
      state.offers.push({pid:p.id, club:buyer.id, name:buyer.name, amount, expires: state.week+2, season: state.season});
      news(state, `${buyer.name} offer £${fmt(amount)} for ${p.name}.`, 'offer');
    }
  }
  // european raid
  if (user.div<=3 && rand()<0.04){
    const best = squadOf(state,user).slice().sort((a,b)=>b.skill-a.skill)[0];
    const raiders = divClubs(state,0).filter(c=>c.rating>=72 && c.players.length<20);
    if (best && best.skill>=60 && best.age<=30 && raiders.length){
      const buyer = pick(raiders);
      const amount = round500(best.value*(1.8+1.2*rand()));
      state.offers.push({pid:best.id, club:buyer.id, name:buyer.name, amount, expires: state.week+2, season: state.season, euro:true});
      news(state, `${buyer.name} want ${best.name}. They are offering £${fmt(amount)}.`, 'offer');
    }
  }
}
function fmt(n){ return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function buyFromList(state, pid){
  const user = state.clubs[state.userClub];
  const entry = state.transferList.find(t=>t.pid===pid); if (!entry) return 'Not on the list any more.';
  const p = state.players[pid]; const seller = p? state.clubs[p.club] : null;
  if (!p || !seller || seller.id===user.id){ state.transferList = state.transferList.filter(t=>t.pid!==pid); return 'He is no longer available.'; }
  if (user.players.length>=20) return 'Squad is full (20 max).';
  if (user.balance - entry.price < -overdraftLimit(state, user)) return 'The bank will not fund that.';
  movePlayer(state, p, seller, user, entry.price); credit(state, user, -entry.price, `Bought ${p.name}`);
  state.transferList = state.transferList.filter(t=>t.pid!==pid);
  news(state, `Signed ${p.name} from ${seller.name} for £${fmt(entry.price)}.`, 'transfer');
  return null;
}
function bidForPlayer(state, pid, amount){
  const user = state.clubs[state.userClub];
  const p = state.players[pid]; const seller = state.clubs[p.club];
  if (!seller || seller.id===user.id) return 'Not available.';
  if (user.players.length>=20) return 'Squad is full (20 max).';
  if (user.balance - amount < -overdraftLimit(state, user)) return 'The bank will not fund that.';
  const sm = managerOf(state, seller.id);
  if (sm){
    if (sm.offers.some(o=>o.pid===p.id && o.human===state.cur)) return 'You already have a bid in for him.';
    sm.offers.push({pid:p.id, club:user.id, name:`${user.name} (${state.managerName})`, amount, expires: state.week+2, season: state.season, human: state.cur});
    const arr = sm.news; arr.unshift({s:state.season, w:state.week, text:`${state.managerName} at ${user.name} have bid £${fmt(amount)} for ${p.name}.`, kind:'offer'}); if (arr.length>40) arr.pop();
    news(state, `Bid of £${fmt(amount)} for ${p.name} sent to ${sm.managerName}. They decide on their turn.`, 'transfer');
    return null;
  }
  if (seller.players.length<=14) return `${seller.name} will not sell, they are short of players.`;
  const since = weeksSinceSigning(state, p);
  if (since < CFG.RESALE_WEEKS) return `${seller.name} only signed him ${since===0? 'this week' : since+' week'+(since===1?'':'s')+' ago'}. They are not listening.`;
  const ratio = amount/Math.max(p.value, p.paid||0);
  const acc = ratio>=1.6? 0.95 : ratio>=1.3? 0.55 : ratio>=1.1? 0.2 : 0.03;
  if (rand()>acc){ news(state, `${seller.name} reject your £${fmt(amount)} bid for ${p.name}.`, 'transfer'); return 'Bid rejected.'; }
  movePlayer(state, p, seller, user, amount); credit(state, user, -amount, `Bought ${p.name}`);
  state.transferList = state.transferList.filter(t=>t.pid!==pid);
  news(state, `Signed ${p.name} from ${seller.name} for £${fmt(amount)}.`, 'transfer');
  return null;
}
function acceptOffer(state, offerIdx){
  const user = state.clubs[state.userClub];
  const o = state.offers[offerIdx]; if (!o) return 'Offer gone.';
  const p = state.players[o.pid];
  // Q45 (Stage Q, Q-d2; John, 23 December 2026, 12:08; MATCHDAY-STAGE-Q-D1-APPROVAL.md, section 4): the player must still exist, belong to
  // this club and be in its squad. If not, the offer goes and nothing else happens. (The Transfers screen never shows such an offer.)
  if (!p || p.club!==user.id || !user.players.includes(p.id)){ state.offers = state.offers.filter(x=>x!==o); return 'Offer gone.'; }
  if (user.players.length<=11) return 'You cannot go below 11 players.';
  if (o.human!==undefined){
    const buyer = state.clubs[o.club]; const bm = state.managers[o.human];
    if (!bm || bm.retired || bm.userClub!==buyer.id){ state.offers = state.offers.filter(x=>x!==o); return 'That manager has moved on. Bid withdrawn.'; }
    if (buyer.players.length>=20){ state.offers = state.offers.filter(x=>x!==o); return `${buyer.name} have a full squad now. Bid withdrawn.`; }
    if (buyer.balance - o.amount < -overdraftLimit(state, buyer)){ state.offers = state.offers.filter(x=>x!==o); return `${bm.managerName} can no longer afford it. Bid withdrawn.`; }
    movePlayer(state, p, user, buyer, o.amount);
    credit(state, user, o.amount, `Sold ${p.name}`); credit(state, buyer, -o.amount, `Bought ${p.name}`);
    const arr = bm.news; arr.unshift({s:state.season, w:state.week, text:`${state.managerName} accepted. ${p.name} joins ${buyer.name} for £${fmt(o.amount)}.`, kind:'transfer'}); if (arr.length>40) arr.pop();
    news(state, `${p.name} sold to ${buyer.name} for £${fmt(o.amount)}.`, 'transfer');
    state.offers = state.offers.filter(x=>x.pid!==o.pid);
    return null;
  }
  if (o.euro && o.club<0){ removePlayer(state, p, user); } else { movePlayer(state, p, user, state.clubs[o.club], o.amount); }
  credit(state, user, o.amount, `Sold ${p.name}`);
  news(state, `${p.name} sold to ${o.name} for £${fmt(o.amount)}.`, 'transfer');
  state.offers = state.offers.filter(x=>x.pid!==o.pid);
  return null;
}
function weeksSinceSigning(state, p){ if (p.signedS===undefined) return 999; return (state.season-p.signedS)*CFG.WEEKS + (state.week-p.signedW); }
function movePlayer(state, p, from, to, price){
  recordFee(state, p, from, to, price);
  from.players = from.players.filter(id=>id!==p.id); to.players.push(p.id); p.club = to.id; p.listed = null;
  p.paid = price!==undefined? price : p.value; p.signedS = state.season; p.signedW = state.week;
  p.wage = Math.max(p.wage||0, wageFor(p.skill)); p.years = Math.max(p.years||0, 3); p.morale = 65; p.unsettled = null; p.requested = false; p.worried = false; p.rebuffs = 0;
  if (from.players.length<14 && !isHuman(state, from.id)) youthFill(state, from, 14);
}
function humanListings(state){
  const out = [];
  for (const m of activeManagers(state)){ if (m.userClub===state.userClub) continue; for (const id of state.clubs[m.userClub].players){ const p = state.players[id]; if (p.listed!==null) out.push({p, m}); } }
  return out;
}
function removePlayer(state, p, from){ from.players = from.players.filter(id=>id!==p.id); p.club = -1; }

// ---------- Season end ----------
function prizeFor(div, pos){ const top = CFG.PRIZE_TOP[div], bot = CFG.PRIZE_BOT[div]; return Math.round(top - (top-bot)*(pos-1)/15); }
function youthFill(state, club, target){
  const sq = squadOf(state, club);
  const mean = sq.length? sq.reduce((s,p)=>s+p.skill,0)/sq.length : (club.div===0? club.rating : CFG.DIV_MEAN[club.div]);
  while (club.players.length<target){
    const counts = {GK:0,DEF:0,MID:0,FWD:0}; squadOf(state,club).forEach(p=>counts[p.pos]++);
    const want = counts.GK<2?'GK':counts.DEF<5?'DEF':counts.MID<5?'MID':counts.FWD<4?'FWD':pick(['DEF','MID','FWD']);
    const p = makePlayer(state, want, Math.max(15, rNorm(mean-9, 5)), rInt(17,19), club.id); refreshValues(p); club.players.push(p.id);
    if (isHuman(state, club.id)) newsTo(state, club.id, `${p.name}, ${p.age}, promoted from the youth team.`, 'info');
  }
}
function emergencyFill(state, club){
  // a human squad under 14: promote the best reserves, then the youth team patch the rest
  const rs = reservesOf(state, club).sort((a,b)=>b.skill-a.skill);
  while (club.players.length<16 && rs.length){ const p = rs.shift(); p.reserve = false; club.reserves = club.reserves.filter(id=>id!==p.id); club.players.push(p.id); p.wage = Math.max(60, Math.round(wageFor(p.skill)*0.7/5)*5); p.years = 3; newsTo(state, club.id, `${p.name} promoted from the youth team to make up the numbers.`, 'warn'); }
  if (club.players.length<16) youthFill(state, club, 16);
}
function developPlayers(state){
  for (const c of state.clubs){
    for (const p of squadOf(state,c)){
      p.age++;
      let d;
      if (p.age<=27){ const room = p.pot - p.skill; d = room>0? Math.min(room, rInt(0,1) + Math.round(room/10)) : rInt(-1,0); }
      else if (p.age<=30) d = rInt(-2,1); else d = rInt(-6,-2);
      p.skill = clamp(p.skill+d, 10, 99);
      if (p.age>=28) p.pot = p.skill;
      p.fitness = 100; p.injury = 0; p.goals = 0; p.apps = 0; p.yellows = 0; p.reds = 0; p.rebuffs = 0; if (p.subApps!==undefined || p.mins!==undefined){ p.subApps = 0; p.mins = 0; }
      if ((p.age>=34 && rand()<0.5) || p.age>=36){ p.retired = true; }
      revalue(p);
    }
    const retired = squadOf(state,c).filter(p=>p.retired);
    for (const p of retired){ removePlayer(state,p,c); if (isHuman(state, c.id)) newsTo(state, c.id, `${p.name} has retired.`, 'info'); }
  }
}
function aiStrengthen(state){
  for (const c of state.clubs){
    if (isHuman(state, c.id)) continue;
    const target = c.div===0? c.rating : CFG.DIV_MEAN[c.div] + (7.5 - (expectedPos(state,c)-1))*CFG.PRESTIGE_SKILL_SPREAD;
    let sq = squadOf(state,c).slice().sort((a,b)=>a.skill-b.skill);
    let mean = sq.reduce((s,p)=>s+p.skill,0)/sq.length;
    if (mean > target+2){
      const n = clamp(Math.ceil((mean-target)/2), 1, 3);
      for (let i=0;i<n;i++){
        const star = sq[sq.length-1-i]; removePlayer(state, star, c);
        const np = makePlayer(state, star.pos, rNorm(target-4, 5), randomAge(), c.id); refreshValues(np); c.players.push(np.id);
      }
    } else if (mean < target-1){
      const n = clamp(Math.ceil((target-mean)/1.2), 1, 8);
      for (let i=0;i<n && i<sq.length;i++){
        const old = sq[i]; removePlayer(state, old, c);
        const np = makePlayer(state, old.pos, rNorm(target+4, 5), randomAge(), c.id); refreshValues(np); c.players.push(np.id);
      }
    }
    youthFill(state, c, 16);
  }
}
function endSeason(state){
  saveCurrent(state); const keepCur = state.cur;
  const summary = { season: state.season, tables: {}, promoted: [], relegated: [], cupWinners: Object.assign({}, state.cupWinners) };
  updatePositions(state);
  // prizes, promotion, relegation
  const moves = [];
  for (const d of [1,2,3,4]){
    const tb = tableFor(state,d); summary.tables[d] = tb.map(c=>({id:c.id, name:c.name, st:{...c.st}}));
    tb.forEach((c,i)=>{
      const pos=i+1; credit(state, c, prizeFor(d,pos), 'League prize money');
      credit(state, c, CFG.TV[d], 'Television money');
      if (!isHuman(state, c.id)) credit(state, c, sponsorBase(state, c), 'Sponsorship');
      credit(state, c, -squadOf(state,c).reduce((s,p)=>s+p.wage,0)*CFG.SUMMER_WEEKS, 'Summer wages');
      const exp = expectedPos(state,c);
      c.confidence = clamp(c.confidence + (exp-pos)*2.5, 0, 100);
      if (pos<=2 && d>1){ moves.push({c, to:d-1}); summary.promoted.push(c.id); c.confidence = clamp(c.confidence+15,0,100); credit(state,c,CFG.PROMO_BONUS[d-1],'Promotion bonus'); }
      if (pos>=15 && d<4){ moves.push({c, to:d+1}); summary.relegated.push(c.id); c.confidence = clamp(c.confidence-15,0,100); }
      if (pos===16 && d===4 && isHuman(state, c.id)) newsTo(state, c.id, 'You have won the League Joker trophy. It is not a compliment.', 'warn');
      { const mg = managerOf(state, c.id); if (mg){ const cr = careerOf(mg); if (pos===1){ mg.trophies.league++; cr.titles[d] = (cr.titles[d]||0)+1; if (d===1 && cr.firstTitle===null) cr.firstTitle = state.season; } if (pos<=2 && d>1){ mg.trophies.promo++; cr.promoInto = cr.promoInto||[]; cr.promoInto.push(d-1); } } }
      c.history.push({season: state.season, div: d, pos, pts: c.st.pts, lc: c.cup.lc.round, fa: c.cup.fa.round, euro: (c.euro && state.euro)? {comp:c.euro.comp, round:c.euro.round, won: state.euro[c.euro.comp].winner===c.id} : null});
      // prestige drifts toward performance
      c.prestige = 0.8*c.prestige + 0.2*prestigeFor(d, pos-1);
    });
  }
  state.honours = state.honours||[];
  { const h = { season: state.season, champions:{}, lc: state.cupWinners.lc, fa: state.cupWinners.fa };
    for (const d of [1,2,3,4]) h.champions[d] = summary.tables[d][0].id;
    if (state.euro) for (const k in state.euro) h[k] = state.euro[k].winner;
    state.honours.push(h); }
  for (const mg of activeManagers(state)){
    withManager(state, state.managers.indexOf(mg), st=>{
      const user = st.clubs[st.userClub];
      const cr = careerOf(mg); cr.seasons++; noteClub(st, mg);
      if (cr.firstEuro===null && st.euro){ for (const k in st.euro) if (st.euro[k].winner===user.id) cr.firstEuro = st.season; }
      if (!cr.best || user.div<cr.best.div || (user.div===cr.best.div && user.leaguePos<cr.best.pos)) cr.best = { div: user.div, pos: user.leaguePos, season: st.season };
      const sm = Object.assign({}, summary);
      sm.userPos = user.leaguePos; sm.userDiv = user.div; sm.userExpected = expectedPos(st,user); sm.userClubId = user.id;
      sm.summerWages = squadOf(st,user).reduce((s,p)=>s+p.wage,0)*CFG.SUMMER_WEEKS;
      if (st.sponsor && st.sponsor.type==='bold'){
        const down = sm.relegated.includes(user.id) || (user.div===4 && user.leaguePos>=13);
        if (down){ credit(st, user, -st.sponsor.clawback, `${st.sponsor.name} clawback`); sm.clawback = st.sponsor.clawback; news(st, `${st.sponsor.name} invoke the relegation clause and take back £${fmt(st.sponsor.clawback)}.`, 'warn'); }
      }
      sm.userBalance = user.balance; sm.userConfidence = user.confidence;
      sm.euro = euroStatus(st, user); sm.euroWinners = {}; if (st.euro) for (const k in st.euro) sm.euroWinners[k] = st.euro[k].winner;
      const q = euroQualifiers(st, sm); sm.qualified = Object.keys(q).find(k=>q[k].includes(user.id)) || null;
      if (user.confidence<=CFG.SACK_CONF) st.gameOver = 'The board reviewed the season and decided to make a change. You have been sacked.';
      if (cr.mode==='big' && cr.seasons<=2 && user.div===1 && user.leaguePos>3) st.gameOver = `The board wanted the title and got ${user.leaguePos}th. You have been sacked.`;
      if (cr.mode==='giant' && cr.seasons===2 && user.div===4) st.gameOver = 'Two seasons in Division 4 is two too many for this club. You have been sacked.';
      st.jobOffer = null;
      if (!st.gameOver){
        const overach = (sm.userExpected - sm.userPos) >= 4 || sm.promoted.includes(user.id);
        if (overach && rand()<0.45){
          const cands = st.clubs.filter(c=>c.div>=1 && !isHuman(st, c.id) && c.prestige>user.prestige+8 && c.prestige<=user.prestige+28 && !sm.relegated.includes(c.id));
          const c = cands.length? jobClub(st, cands) : null;
          if (c){ st.jobOffer = c.id; st.jobOfferExpires = 2; news(st, `${c.name} have approached you about their vacant manager's job.`, 'job'); }
        }
      }
      st.seasonSummary = sm; mg.pendingReview = true;
    });
  }
  for (const mv of moves){ const up = mv.to<mv.c.div; mv.c.div = mv.to; mv.c.prestige = up? Math.max(mv.c.prestige, prestigeFor(mv.to,12)) : Math.min(mv.c.prestige, prestigeFor(mv.to,3)); }
  state.euroEntrants = euroQualifiers(state, summary);
  for (const c of state.clubs){ if (c.div>=1) c.support = Math.round((1-CFG.SUPPORT_BLEND)*supportOf(state, c) + CFG.SUPPORT_BLEND*demandTarget(state, c)); }
  expireContracts(state);
  developPlayers(state);
  if (CFG.FIXES.FREE_AGENT_COUNTERS) for (const id of state.freeAgents||[]){ const p = state.players[id]; if (p && p.club===-2){ p.goals = 0; p.apps = 0; p.yellows = 0; p.reds = 0; if (p.subApps!==undefined || p.mins!==undefined){ p.subApps = 0; p.mins = 0; } } }   // the season's counters start from nought for a player without a club too: see CFG.FIXES
  for (const c of state.clubs) c.matches = 0;
  aiStrengthen(state);
  reservesSeasonEnd(state);
  for (const mg of activeManagers(state)){ const c = state.clubs[mg.userClub]; if (c.players.length<16) emergencyFill(state, c); }
  for (const id in state.players) if (state.players[id].club===-1) delete state.players[id];
  state.freeAgents = (state.freeAgents||[]).filter(id=>state.players[id]);
  for (const c of state.clubs){ c.st = {p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}; }
  state.season++; state.week = 1;
  buildSchedule(state); updatePositionsByPrestige(state);
  for (const mg of activeManagers(state)){
    withManager(state, state.managers.indexOf(mg), st=>{
      openPreseason(st);
      st.userResults = {}; st.userEuro = {};
      if (st.gameOver && !st.sackOffer) st.sackOffer = bottomClub(st);
      st.offers = []; st.transferList = [];
      transferWeek(st);
    });
  }
  setCurrent(state, keepCur);
}
function updatePositionsByPrestige(state){ for (const d of [1,2,3,4]) divClubs(state,d).slice().sort((a,b)=>b.prestige-a.prestige).forEach((c,i)=>c.leaguePos=i+1); }
function acceptJob(state){
  const c = state.clubs[state.jobOffer]; if (!c) return;
  if (heldByAnother(state, c.id)){ const gone = `${c.name} have appointed someone else.`; news(state, gone, 'job'); state.jobOffer = null; return gone; }   // (Q42)
  moveManager(state, c.id);
  news(state, `You have taken over at ${c.name}.`, 'job');
}

// ---------- New game ----------
function newGame(opts={}){
  rngGame = null; rngOwn = false;   // (a new game draws from the shared stream until it has its own: enableSubs)
  if (opts.seed!==undefined) seedRng(opts.seed);
  nextPlayerId = 1;
  const state = { season: 1, week: 1, players: {}, clubs: [], managers: [], cur: 0, cupWinners: {}, lastSlim: [], lastWeekInfo: null };
  CLUB_DATA.forEach(([div,name,short],i)=>{
    const idx = i%16;
    const c = { id:i, name, short, div, prestige: prestigeFor(div,idx), capacity: capacityFor(div,idx),
      balance: 0, players: [], formation:'4-4-2', confidence: CFG.CONF_START, overdraftWeeks:0, ledger: [], history: [],
      st:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}, leaguePos: idx+1, cup:{lc:{round:0,out:false}, fa:{round:0,out:false}}, xi:null,
      staff:{coach:1, physio:1, scout:1, youth:0}, training:'normal', safety: clamp(Math.round((CFG.QB5E.SAFETY? CFG.SAFETY_QB5E.START[0] + prestigeFor(div,idx)/64*CFG.SAFETY_QB5E.START[1] : 45 + prestigeFor(div,idx)/64*40) + rInt(-8,8)), 20, 95), build:null, academy:1, academyBuild:null, reserves:[] };
    const [bHi,bLo] = CFG.START_BALANCE[div]; c.balance = round500(bHi - (bHi-bLo)*idx/15);
    c.support = Math.round(c.capacity*CFG.FILL[div]);
    const mean = CFG.DIV_MEAN[div] + (7.5-idx)*CFG.PRESTIGE_SKILL_SPREAD;
    for (const pos of SQUAD_TEMPLATE){ const p = makePlayer(state, pos, rNorm(mean, CFG.SKILL_SD), randomAge(), c.id); refreshValues(p); c.players.push(p.id); }
    state.clubs.push(c);
  });
  makeEuroClubs(state);
  const names = opts.managers && opts.managers.length? opts.managers : [opts.managerName || 'The Gaffer'];
  const mode = opts.mode||'classic';
  if (mode==='giant') setupFallenGiant(state, opts);
  if (mode==='big'){ opts.userClub = divClubs(state,1).slice().sort((a,b)=>b.prestige-a.prestige)[0].id; }
  const st = finishNewGame(state, opts, names);
  qb5eMigrate(st, true);   // (Q-b5e: a new game has nothing to change from before the rules; marked, so a reload never treats it as old)
  if (mode==='skint') setupSkint(st);
  if (mode==='relegation') setupRelegation(st);
  if (mode==='big') setupBigJob(st);
  // UI22 (Q-b5e, an option of game creation, on from the New game screen): two youth team players at each human manager's club,
  // made by the intake's own maker for the club as it stands (academy grade 1, no youth coach), after every kind of start has set
  // up its clubs (in Relegation scrap, at the club taken over at Christmas). Without the option the game is made exactly as before.
  if (opts.startYouth) for (const mg of activeManagers(st)){ const c = st.clubs[mg.userClub]; const two = youthMake(st, c, 2, youthCoaching(c).bonus);
    newsTo(st, c.id, `Your youth team: ${two.map(p=>`${p.name} (${p.pos}, ${p.age})`).join(', ')}. See the Youth tab. The next intake arrives at the end of the season.`, 'info'); }
  if (CFG.SUBS.on) enableSubs(st, 1);   // (Stage S: a new game has the substitution rules from the outset, when they are switched on)
  return st;
}
const MODES = {
  classic:    { name:'Classic',           blurb:'A random Division 4 club, a small ground and a smaller bank balance. The way it was.' },
  skint:      { name:'Skint',             blurb:'A Division 4 club deep in the overdraft with a wage bill it cannot afford. The bank gives you twelve weeks.' },
  relegation: { name:'Relegation scrap',  blurb:'Take over the club bottom of Division 1 at Christmas, 22 games to save them.' },
  giant:      { name:'Fallen giant',      blurb:'A famous club that has slid to Division 4: huge ground, ageing stars on big wages, a board that expects the glory days back.' },
  big:        { name:'Big job',           blurb:'The biggest club in the land. The title is expected in your first season. Anything less and you are out.' },
};
function setupSkint(state){
  const u = state.clubs[state.userClub];
  // overpaid squad and a hole in the bank
  for (const p of squadOf(state,u)){ p.wage = Math.round(p.wage*1.6/5)*5; p.years = Math.max(p.years, 2); }
  u.balance = -Math.round(overdraftLimit(state, u)*1.2/500)*500;
  u.overdraftWeeks = CFG.OVERDRAFT_SACK_WEEKS - 12;
  u.confidence = 45;
  news(state, `The club is £${fmt(-u.balance)} in the red, the wage bill is a disgrace and the bank has given the board twelve weeks. Sell, cut and survive.`, 'warn');
}
function setupRelegation(state){
  // let the season run to Christmas, then hand over the club at the bottom of Division 1
  const name = state.managerName;
  for (let w=1; w<CFG.CONTRACT_WINDOW_WEEK; w++) advanceWeek(state);
  updatePositions(state);
  const bottom = tableFor(state,1)[15];
  moveManager(state, bottom.id);
  const m = state.managers[state.cur]; m.career = null; careerOf(m).mode = 'relegation'; noteClub(state, m);
  state.news = []; state.userResults = {}; state.userEuro = {}; state.userSel = []; state.euroSel = []; state.scoutReport = [];
  bottom.confidence = 40; bottom.ledger = [];
  news(state, `Welcome to ${bottom.name}, ${name}. Bottom of Division 1 at Christmas with ${CFG.WEEKS - state.week + 1} weeks to go. Keep them up and you are a hero.`, 'warn');
  saveCurrent(state);
}
function setupFallenGiant(state, opts){
  const famous = ['Liverpool','Manchester United','Arsenal','Everton','Leeds United','Tottenham Hotspur'];
  const giants = divClubs(state,1).filter(c=>famous.includes(c.name));
  const g = pick(giants.length? giants : divClubs(state,1).slice(0,4)); const x = pick(divClubs(state,4));
  // swap divisions and squads: the giant keeps its name, ground and support; the small club takes its place in Division 1
  const gPlayers = g.players.slice(), xPlayers = x.players.slice();
  g.players = xPlayers; x.players = gPlayers; for (const id of g.players) state.players[id].club = g.id; for (const id of x.players) state.players[id].club = x.id;
  const gDiv = g.div, xDiv = x.div; g.div = xDiv; x.div = gDiv;
  const gP = g.prestige; g.prestige = prestigeFor(4, 4); x.prestige = prestigeFor(1, 13);
  const gBal = g.balance; g.balance = 20000; x.balance = Math.round(gBal*0.6);
  g.support = Math.round(demandTarget(state, g)*2.2);
  g.safety = CFG.QB5E.SAFETY? CFG.SAFETY_QB5E.GIANT : 40;
  // three ageing stars on wages the club cannot afford
  for (let i=0;i<3;i++){ const p = makePlayer(state, ['FWD','MID','DEF'][i], rNorm(56, 4), rInt(32,34), g.id); refreshValues(p); p.wage = Math.round(p.wage*3.5/5)*5; p.years = 2; p.pot = p.skill; g.players.push(p.id); }
  while (g.players.length>20){ const worst = squadOf(state,g).sort((a,b)=>a.skill-b.skill)[0]; removePlayer(state, worst, g); }
  g.confidence = 45;
  opts.userClub = g.id;
  state.giantNote = `${g.name} have fallen all the way to Division 4. The ground holds ${fmt(g.capacity)}, three old stars are on £${fmt(squadOf(state,g).slice().sort((a,b)=>b.wage-a.wage)[0].wage)} a week, and the board remember better days. Get them back.`;
}
function setupBigJob(state){
  const u = state.clubs[state.userClub]; u.confidence = 45;
  news(state, `Welcome to ${u.name}. The board expect the title this season. Second will not do.`, 'warn');
}
function makeEuroClubs(state){
  if (state.clubs.some(c=>c.div===0)) return;
  EURO_POOL.forEach(([name,short,rating,group],k)=>{
    const id = state.clubs.length;
    const capacity = Math.round((8000 + (rating-40)*1600)/100)*100;
    const c = { id, name, short, div:0, rating, group, prestige: clamp((rating-36)*1.4, 0, 70), capacity, support: Math.round(capacity*0.7), ticket: 8,
      balance: 3000000, players: [], formation:'4-4-2', confidence: 60, overdraftWeeks:0, ledger: [], history: [],
      st:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}, leaguePos: 8, cup:{lc:{round:0,out:false}, fa:{round:0,out:false}}, xi:null,
      staff:{coach:2, physio:2, scout:2}, training:'normal', safety: 85, build:null, euro:null };
    state.clubs.push(c);
    for (const pos of SQUAD_TEMPLATE){ const p = makePlayer(state, pos, rNorm(rating, 6), randomAge(), c.id); refreshValues(p); c.players.push(p.id); }
  });
}
function finishNewGame(state, opts, names){
  const pool = shuffle(divClubs(state,4).map(c=>c.id));
  state.managers = names.slice(0,8).map((name,i)=>({ userClub: (i===0 && opts.userClub!==undefined)? opts.userClub : pool[i], managerName: name, userSel: [], sponsor:null, seasonTicket:null, loan:null, preseason:null,
    jobOffer:null, jobOfferExpires:undefined, sackOffer:null, gameOver:null, userResults:{}, userEuro:{}, euroSel:[], offers:[], transferList:[], news:[], seasonSummary:null, scoutReport:[], retired:false, ready:false, pendingReview:false, trophies:{league:0, lc:0, fa:0, promo:0, ec:0, cwc:0, uefa:0} }));
  if (opts.userClub!==undefined) for (let i=1;i<state.managers.length;i++) if (state.managers[i].userClub===opts.userClub) state.managers[i].userClub = pool[8];
  buildSchedule(state);
  state.gameId = (opts.gameId!==undefined)? opts.gameId : (Date.now().toString(36)+Math.floor(rand()*1e6).toString(36));
  for (let i=0;i<state.managers.length;i++){
    setCurrent(state, i);
    { const cr = careerOf(state.managers[i]); cr.mode = opts.mode||'classic'; noteClub(state, state.managers[i]); }
    openPreseason(state); transferWeek(state);
    news(state, state.giantNote && i===0? state.giantNote : `Welcome to ${state.clubs[state.userClub].name}, ${state.managerName}. The board expect a mid-table finish. Prove them wrong.`, 'info');
    saveCurrent(state);
  }
  setCurrent(state, 0);
  return state;
}


// ---------- UI helpers ----------
function nextFixture(state){
  const wk = state.schedule[state.week-1]; const uid = state.userClub;
  if (wk.type==='league'){
    const f = state.fixtures[state.clubs[uid].div][wk.round].find(x=>x.h===uid||x.a===uid);
    return {type:'league', home: f.h===uid, opp: state.clubs[f.h===uid?f.a:f.h]};
  }
  const t = state.cups[wk.cup].ties.find(x=>x.h===uid||x.a===uid);
  if (!t) return {type:'none', cup: wk.cup, round: wk.round};
  return {type:'cup', cup: wk.cup, round: wk.round, home: t.h===uid, opp: state.clubs[t.h===uid?t.a:t.h], neutral: wk.round===5};
}
function buildXI(state, club, selectedIds, formationName){
  const fm = FORMATIONS[formationName||club.formation||'4-4-2'];
  const sel = (selectedIds||[]).map(id=>state.players[id]).filter(p=>p && p.club===club.id && available(p));
  const need = [['GK',1],['DEF',fm.d],['MID',fm.m],['FWD',fm.f]];
  const used = new Set(); const xi = [];
  for (const [slot,n] of need){
    const c = sel.filter(p=>p.pos===slot&&!used.has(p.id)).sort((a,b)=>b.skill-a.skill);
    for (let i=0;i<n&&i<c.length;i++){ used.add(c[i].id); xi.push({p:c[i],slot}); }
  }
  const fill = (pool) => {
    for (const [slot,n] of need){
      let have = xi.filter(x=>x.slot===slot).length; if (have>=n) continue;
      const c = pool.filter(p=>!used.has(p.id)).sort((a,b)=>effSkill(b,slot)-effSkill(a,slot));
      for (const p of c){ if (have>=n) break; used.add(p.id); xi.push({p,slot}); have++; }
    }
  };
  fill(sel);
  if (xi.length<11){
    const rest = squadOf(state,club).filter(p=>available(p) && !used.has(p.id));
    for (const [slot,n] of need){
      let have = xi.filter(x=>x.slot===slot).length; if (have>=n) continue;
      const c = rest.filter(p=>p.pos===slot && !used.has(p.id)).sort((a,b)=>b.skill-a.skill);
      for (const p of c){ if (have>=n) break; used.add(p.id); xi.push({p,slot}); have++; }
    }
    fill(rest);
  }
  return xi;
}
function listPlayer(state, pid, price){ const p = state.players[pid]; if (p && p.club===state.userClub) p.listed = price; }
function unlistPlayer(state, pid){ const p = state.players[pid]; if (p) p.listed = null; state.offers = state.offers.filter(o=>o.pid!==pid); }
function rejectOffer(state, idx){ state.offers.splice(idx,1); }
function declineJob(state){ state.jobOffer = null; }
function boardMood(conf){ return conf>=75?'delighted':conf>=55?'content':conf>=35?'uneasy':conf>=18?'worried':'furious'; }
const SAVE_VERSION = 4;
function migrate(state){
  const from = state.v||1;
  if (!state.managers){ // pre-multiplayer save: wrap the single manager
    state.managers = [{ userClub: state.userClub, managerName: state.managerName||'The Gaffer', userSel: state.userSel||[], sponsor: state.sponsor||null, seasonTicket: state.seasonTicket||null, loan: state.loan||null, preseason: state.preseason||null,
      jobOffer: state.jobOffer===undefined? null : state.jobOffer, jobOfferExpires: state.jobOfferExpires, sackOffer: state.sackOffer||null, gameOver: state.gameOver||null, userResults: state.userResults||{}, offers: state.offers||[], transferList: state.transferList||[], news: state.news||[], seasonSummary: state.seasonSummary||null, retired:false, ready:false, pendingReview:false, trophies:{league:0, lc:0, fa:0, promo:0} }];
    state.cur = 0;
  }
  for (const m of state.managers){ m.euroSel = m.euroSel||[]; m.userEuro = m.userEuro||{}; m.scoutReport = m.scoutReport||[]; m.trophies = Object.assign({league:0, lc:0, fa:0, promo:0, ec:0, cwc:0, uefa:0}, m.trophies||{});
    if (!m.career){ const cr = careerOf(m); const club = state.clubs[m.userClub]; cr.seasons = club? club.history.length : Math.max(0, state.season-1); cr.titles[1] = m.trophies.league; cr.promoInto = Array.from({length:m.trophies.promo}, ()=>3); if (club) cr.clubs.push({ id: club.id, name: club.name, from: 1 }); } }
  state.gameId = state.gameId || ('old'+Date.now().toString(36));
  state.honours = state.honours||[]; state.records = state.records||{}; state.freeAgents = state.freeAgents||[];
  for (const id in state.players){ const p = state.players[id];
    if (p.years===undefined) p.years = rInt(CFG.CONTRACT_YEARS[0], CFG.CONTRACT_YEARS[1]);
    if (p.morale===undefined) p.morale = clamp(Math.round(rNorm(CFG.MORALE_START, 8)), 20, 95);
    if (p.yellows===undefined) p.yellows = 0; if (p.reds===undefined) p.reds = 0; if (p.ban===undefined) p.ban = 0; }
  for (const c of state.clubs){
    c.staff = c.staff||{coach:1, physio:1, scout:1}; c.training = c.training||'normal'; if (c.safety===undefined) c.safety = 55; if (c.build===undefined) c.build = null;
    c.cup = c.cup||{lc:{round:0,out:false}, fa:{round:0,out:false}}; if (c.euro===undefined) c.euro = null; c.gates = c.gates||[];
    if (c.staff.youth===undefined) c.staff.youth = 0; c.academy = c.academy||1; if (c.academyBuild===undefined) c.academyBuild = null; c.reserves = c.reserves||[]; c.matches = c.matches||0;
  }
  if (!state.clubs.some(c=>c.div===0)){ makeEuroClubs(state); state.euro = null; for (const c of state.clubs) c.euro = null; }   // Europe starts next season
  if (!state.cups && state.cup){ state.cups = { fa: state.cup }; }
  subsMigrate(state, from);
  qb5eMigrate(state, false);
  state.v = saveVersion();
  return from;
}
function restore(state){ let m=0; for (const id in state.players) m=Math.max(m, +id); nextPlayerId = m+1; migrate(state); if (state.subs && state.subs.rng===undefined) state.subs.rng = subsRngSeed(state); rngUse(state); if (state.managers) setCurrent(state, state.cur||0); return state; }

// ---------- Stage Q, Q-d2: looking at a saved game before it is opened, and the repairs of Q49 ----------
// (John, 23 December 2026, 17:09, MATCHDAY-STAGE-Q-D2-REVIEW.md.) Nothing here runs on its own: the interface asks. A game with nothing
// wrong is only read, and opens exactly as before.

// Something done to a COPY of a game, without leaving a mark on the game being played: the numbers players are given next and the random
// numbers are put back as they were, whatever happens, and not one of the page's own random numbers is drawn.
function isolated(fn){ const keep = [rngA, rngGame, rngOwn, nextPlayerId]; rngA = 0x51A91; rngGame = null; rngOwn = false; try { return fn(); } finally { [rngA, rngGame, rngOwn, nextPlayerId] = keep; } }

// Is this a whole game? Answers what is wrong, in the order found (nothing, for a sound one). It asks only what the game cannot do without:
// every value here is used as it stands somewhere in a week.
function saveFaults(st){
  const bad = [], no = w => { if (bad.length<8) bad.push(w); }, int = (x,a,b) => Number.isInteger(x) && x>=a && x<=b, num = x => typeof x==='number' && isFinite(x), obj = x => !!x && typeof x==='object' && !Array.isArray(x);
  if (!obj(st) || !obj(st.players) || !Array.isArray(st.clubs) || !Array.isArray(st.managers)) return ['not a game'];
  if (!int(st.season,1,100000)) no('season'); if (!int(st.week,1,CFG.WEEKS)) no('week');
  if (st.clubs.length<CLUB_DATA.length) no('clubs missing');
  if (!Array.isArray(st.schedule) || st.schedule.length!==CFG.WEEKS || !st.schedule.every(w=>obj(w) && typeof w.type==='string')) no('the list of weeks');
  const club = x => int(x,0,st.clubs.length-1), div = {};
  st.clubs.forEach((c,i)=>{ if (!obj(c) || c.id!==i || typeof c.name!=='string' || !Array.isArray(c.players) || !Array.isArray(c.reserves) || !Array.isArray(c.ledger) || !Array.isArray(c.history) || !num(c.balance) || !num(c.capacity) || !int(c.div,0,4) || !obj(c.st) || !obj(c.staff) || !obj(c.cup) || !c.ledger.every(l=>obj(l) && num(l.amount)) || !['p','w','d','l','gf','ga','pts'].every(k=>num(c.st[k]))){ no('club '+i); return; } div[c.div] = (div[c.div]||0)+1; if (c.div>=1 && c.players.length<1) no(c.name+' has no players'); });
  for (const d of [1,2,3,4]) if (div[d]!==16) no('division '+d);
  if (!obj(st.fixtures) || ![1,2,3,4].every(d=>Array.isArray(st.fixtures[d]) && st.fixtures[d].every(r=>Array.isArray(r) && r.every(f=>obj(f) && club(f.h) && club(f.a))))) no('fixtures');
  for (const id in st.players){ const p = st.players[id]; if (!obj(p) || String(p.id)!==id || typeof p.name!=='string' || !['GK','DEF','MID','FWD'].includes(p.pos) || !['skill','age','fitness','injury','goals','apps','wage','value','years','morale'].every(k=>num(p[k])) || !(club(p.club) || int(p.club,-2,-1))){ no('player '+id); if (bad.length>=8) break; } }
  if (!st.managers.length || !int(st.cur,0,st.managers.length-1)) no('managers');
  st.managers.forEach((m,i)=>{ if (!obj(m) || !club(m.userClub) || typeof m.managerName!=='string' || !Array.isArray(m.userSel) || !Array.isArray(m.offers) || !Array.isArray(m.transferList) || !Array.isArray(m.news) || !obj(m.career) || !obj(m.trophies) || (!m.retired && !m.gameOver && st.clubs[m.userClub] && !(st.clubs[m.userClub].div>=1))) no('manager '+(i+1)); });
  if (st.managers.length && st.managers.every(m=>m && m.retired)) no('no manager left');
  return bad;
}

// The two kinds of damage a fault of earlier versions could leave (Q42, Q49), told apart from anything that cannot be put right for certain.
//   shared   clubs with more than one manager still in post: { club, managers: [their places in the game's list] }
//   stale    a player entered in a squad he does not belong to, or twice in the one he does, his own record being clear: { pid, owner, from: [clubs], twice }
//   unclear  anything where the record does not say which is right: words for whoever looks into it, and nothing is done
function inspectSave(st){
  const out = { shared: [], stale: [], unclear: [] }, by = {}, at = {};
  st.managers.forEach((m,i)=>{ if (!m.retired && !m.gameOver) (by[m.userClub] = by[m.userClub]||[]).push(i); });
  for (const id in by) if (by[id].length>1) out.shared.push({ club: +id, managers: by[id] });
  for (const c of st.clubs) for (const k of ['players','reserves']) for (const id of c[k]) (at[id] = at[id]||[]).push([c.id, k]);
  for (const id in at){ const p = st.players[id], e = at[id]; if (e.length===1 && p && p.club===e[0][0]) continue;
    const names = [...new Set(e.map(x=>st.clubs[x[0]].name))].join(' and '), mine = p? e.filter(x=>x[0]===p.club) : [];
    if (!p) out.unclear.push(`player ${id} has no record, and is listed at ${names}`);
    else if (!mine.length) out.unclear.push(`${p.name} is listed at ${names}, but his record says ${st.clubs[p.club]? st.clubs[p.club].name : 'he has no club'}`);
    else if (new Set(mine.map(x=>x[1])).size>1) out.unclear.push(`${p.name} is in both the squad and the youth team of ${st.clubs[p.club].name}`);
    else out.stale.push({ pid: p.id, owner: p.club, from: [...new Set(e.filter(x=>x[0]!==p.club).map(x=>x[0]))], twice: mine.length>1 }); }
  for (const id in st.players){ const p = st.players[id]; if (p.club>=0 && !at[id]) out.unclear.push(`${p.name}'s record says ${st.clubs[p.club].name}, which does not list him`); }
  if (st.weekStep && (out.shared.length || out.stale.length)) out.unclear.push('the game was saved in the middle of a week');
  // the same damage a second time, in a game that says it has been put right: something else is wrong
  for (const r of st.repaired||[]){ for (const x of out.stale) if ((r.players||[]).includes(x.pid)) out.unclear.push(`${st.players[x.pid].name} has been put right before`); }
  out.any = !!(out.shared.length || out.stale.length || out.unclear.length); return out;
}

// A saved game looked at on a copy: what is wrong with it, if anything, and what it would be once opened. Changes nothing anywhere.
function examineSave(data){
  if (!data || typeof data!=='object' || !data.players || typeof data.players!=='object' || !Array.isArray(data.clubs) || !data.season) return { bad: ['not a game'] };
  return isolated(() => { let st = null; try { st = restore(JSON.parse(JSON.stringify(data))); } catch(e){ return { bad: ['it cannot be read: '+e.message] }; }
    let bad = null; try { bad = saveFaults(st); } catch(e){ bad = ['it cannot be checked: '+e.message]; } if (bad.length) return { bad };
    return { bad: null, found: inspectSave(st), state: st }; });
}

// Q49, the player in two squads: only the entries that are wrong go. Answers the managers whose chosen team held such an entry.
function repairSquads(st, stale){
  saveCurrent(st); const touched = [];
  for (const x of stale){ const p = st.players[x.pid];
    for (const id of x.from){ const c = st.clubs[id]; for (const k of ['players','reserves']) c[k] = c[k].filter(q=>q!==p.id);
      st.managers.forEach((m,i)=>{ if (m.retired || m.userClub!==id) return; for (const k of ['userSel','euroSel']) if ((m[k]||[]).includes(p.id)){ m[k] = m[k].filter(q=>q!==p.id); if (!touched.includes(i)) touched.push(i); } }); }
    if (x.twice){ const c = st.clubs[x.owner]; for (const k of ['players','reserves']) c[k] = c[k].filter((q,i,a)=>q!==p.id || a.indexOf(q)===i); } }
  setCurrent(st, st.cur); return touched;
}
// Q49, two managers at one club: the club that would take the one who leaves (the lowest computer club, as after a sacking), and the move,
// made only when he has accepted. He is not sacked and nothing says he was. His loan goes, as whenever a manager changes club.
function recoveryOffer(st, i){ return isolated(() => { restore(st); return withManager(st, i, s => bottomClub(s)); }); }
function recoveryMove(st, i, clubId){ return isolated(() => { restore(st); return withManager(st, i, s => { const was = s.clubs[s.userClub]; if (!s.managers.some((m,k)=>k!==i && !m.retired && m.userClub===was.id) || isHuman(s, clubId)) return false;
  moveManager(s, clubId, true); s.userSel = []; s.euroSel = [];
  news(s, `By agreement you have left ${was.name} and taken over at ${s.clubs[clubId].name}. Your career record comes with you.`, 'job'); return s.userClub===clubId; }); }); }

// Held against the game as it was: everything a repair must leave alone. Answers what is different that should not be (nothing, if all is well).
function recoveryFaults(before, after, moves, stale){
  const bad = [], same = (a,b,w) => { if (JSON.stringify(a)!==JSON.stringify(b)) bad.push(w); }, gone = new Map(); saveCurrent(before); saveCurrent(after);
  for (const x of stale){ for (const id of x.from) gone.set(id, (gone.get(id)||new Set()).add(x.pid)); if (x.twice) gone.set(x.owner, (gone.get(x.owner)||new Set())); }
  same(before.players, after.players, 'the players'); const to = new Set(moves.map(m=>m.to)), left = new Set(moves.map(m=>m.i));
  before.clubs.forEach((c,i)=>{ const d = after.clubs[i]; same(c.balance, d.balance, c.name+"'s balance"); const strip = (k, x) => k==='xi' || (to.has(i) && ['ledger','ledgerCut','confidence','overdraftWeeks','training','focus','priority','retrain','trainLog'].includes(k))? undefined : x;
    const list = q => gone.has(i)? [...new Set(q)].filter(id=>!gone.get(i).has(id)) : q; bad.push(...(JSON.stringify(Object.assign({}, c, { players: list(c.players), reserves: list(c.reserves) }), strip)===JSON.stringify(d, strip)? [] : [c.name])); });
  before.managers.forEach((m,i)=>{ const n = after.managers[i], wrong = new Set(); for (const [c,s] of gone) if (c===m.userClub) for (const id of s) wrong.add(id);
    if (!left.has(i)) same(Object.assign({}, m, { userSel: (m.userSel||[]).filter(id=>!wrong.has(id)), euroSel: (m.euroSel||[]).filter(id=>!wrong.has(id)) }), n, m.managerName);
    else { same(m.trophies, n.trophies, m.managerName+"'s honours"); same(Object.assign({}, m.career, { clubs: null }), Object.assign({}, n.career, { clubs: null }), m.managerName+"'s career"); same((m.career.clubs||[]).map(c=>[c.id,c.name,c.from]), (n.career.clubs||[]).slice(0,(m.career.clubs||[]).length).map(c=>[c.id,c.name,c.from]), m.managerName+"'s clubs"); if (n.gameOver) bad.push(m.managerName+' has been sacked'); } });
  for (const k of ['season','week','honours','records','fixtures','schedule','cups','euro','cupWinners','freeAgents','gameId']) same(before[k], after[k], k);
  return bad;
}
// Can it be played? A copy is played to the end of the next season with the plainest of decisions, and thrown away. Answers what went wrong, or null.
function trialSave(state){
  return isolated(() => { try { const st = restore(JSON.parse(JSON.stringify(state))), end = st.season+2;
    for (let n=0; st.season<end; n++){ if (n>3*CFG.WEEKS) return 'the seasons do not go on';
      st.managers.forEach((m,i)=>{ if (m.retired) return; withManager(st, i, s=>{ if (s.gameOver){ for (let k=0; k<3 && s.gameOver; k++) takeSackOffer(s); } const c = s.clubs[s.userClub]; s.managers[i].pendingReview = false;
        if (s.preseason && s.preseason.pending){ if (!s.preseason.sponsorDone) chooseSponsor(s, 0); if (!s.preseason.ticketsDone) setSeasonTickets(s, 12); } s.userSel = autoSelect(s, c, c.formation).map(x=>x.p.id); s.euroSel = s.userSel.slice(); }); });
      const pre = activeManagers(st).map(m=>{ const c = st.clubs[m.userClub]; return [c, c.balance, c.ledger[c.ledger.length-1]]; });
      if (subsOn(st)) subsAdvanceWeek(st); else advanceWeek(st);
      const f = inspectSave(st); if (f.any) return 'the damage comes back';
      for (const [c, b, last] of pre){ const i = last? c.ledger.lastIndexOf(last) : -1; if ((last && i<0) || !isHuman(st, c.id)) continue; if (c.balance!==b+c.ledger.slice(i+1).reduce((a,l)=>a+l.amount, 0)) return c.name+"'s money does not add up"; } }
    return saveFaults(st)[0] || null; } catch(e){ return e.message; } });
}

// ---------- Exports ----------
const Engine = { CFG, CLUB_DATA, FORMATIONS, newGame, advanceWeek, endSeason, autoSelect, tableFor, squadOf, divClubs, expectedPos,
  subsWeekStart, subsWeekPending, subsWeekView, subsWeekDecide, subsWeekContinue, subsAdvanceWeek, subsFreeze, subsThaw, subsHalfTimeSetting, subsNeedsAttention, weekFixtures, euroFixtures,
  subsOn, enableSubs, subsStart, subsHalfTime, subsHalfTimeView, subsFinish, subsCommit, playMatchSubs, playMatchAny, autoBench, subsBenchFor, subsReslot, subsRate, subsCond, subsAIPlan, subsAIHalfTime, subsAIFor, subsAILean, subsPickScorer, pickScorer,
  buyFromList, bidForPlayer, acceptOffer, acceptJob, teamStrength, effSkill, fmt, seedRng, CUP_ROUND_NAMES, refreshValues, wageFor, valueFor,
  nextFixture, buildXI, listPlayer, unlistPlayer, rejectOffer, declineJob, boardMood, restore, prizeFor, overdraftLimit,
  setPieceRows, shootOutRows,
  incidentRows, offsidesOf, dramaRows,
  setStaff, staffRoleWage, setTraining, FOCUS_KEYS, focusOf, priorityOf, setFocus, setPriority, canImprove, trainingShare, trainingChance, coachingNote, focusCount, resetTraining, trainingRecord, OUTFIELD, posPenalty, slotWorth, canLearn, retrainKind, retrainPace, retrainWeeks, learnerOf, coachedOf, setRetrain, retrainWeek, retrainInfo, POS_WORD, matchStats, statRows, rateMatch, matchSeed, expectedPoints, playerRecord, matchReport, startBuild, buildCost, improveSafety, safetyCost, canSeePot, staffWages, staffWagesThisWeek, staffGradesThisWeek, youthCoaching,
  chooseSponsor, setSeasonTickets, seasonTicketForecast, takeLoan, repayLoan, loanMax, sponsorBase,
  takeSackOffer, resign, bottomClub, updatePositions,
  isHuman, managerOf, activeManagers, setCurrent, saveCurrent, withManager, retireManager, standings, humanListings, renameClub, renamePlayer, scoutSearch, topScorers, gateSummary, supportOf, demandTarget, turnover, ticketOf, setTicketPrice, ticketAdvice, renameAnyClub,
  euroSlot, euroTieFor, euroStatus, euroRoundName, EURO_POOL, SAVE_VERSION, SAVE_VERSION_SUBS, saveVersion, subsMigrate, migrate,
  PLAN_KEYS, BALANCED, cleanPlan, planOf, setTactics, resetTactics, clubStyle, styleHint, sidePower, planFor, matchModel, playMatch, scoutReport, scoutGrade, scoutFixture, scoutEuroFixture, clubForm,
  contractAsk, offerContract, releasePlayer, freeAgentsList, signFreeAgent, playerStatus, moraleWord, moraleFactor, available, wantsYears, letGo,
  reservesOf, upgradeAcademy, promoteReserve, releaseReserve,
  clubRecords, topClubScorers, careerOf, careerScore, careerSummary, SCORE, MODES,
  examineSave, inspectSave, saveFaults, repairSquads, recoveryOffer, recoveryMove, recoveryFaults, trialSave, isolated };
const APART = new Set(['examineSave','inspectSave','saveFaults','recoveryFaults','trialSave','isolated','repairSquads','recoveryOffer','recoveryMove']);   // (Q-d2: these look at a game that is not the one being played)
for (const k of Object.keys(Engine)){ const f = Engine[k]; if (typeof f==='function' && k!=='seedRng' && k!=='restore' && !APART.has(k)) Engine[k] = function(state){ rngUse(state); return f.apply(this, arguments); }; }   // (Stage S, S-d reload correction: see rngGame)
if (typeof location!=='undefined' && location && /[?&]rules=1\.7(&|$)/.test(String(location.search||''))){ CFG.TACTICS.on = false; CFG.TRAINING.on = false; CFG.RETRAIN.on = false; CFG.RECORDS.on = false; CFG.SCOUTING.on = false; CFG.FIXES.ET_GOALS_ONCE = false; CFG.FIXES.FREE_AGENT_COUNTERS = false; for (const k of Object.keys(CFG.QB5E)) CFG.QB5E[k] = false; CFG.START_YOUTH = false; }   // a test switch for the comparison tools: the rules of 1.7.1
if (typeof location!=='undefined' && location && /[?&]rules=1\.8(&|$)/.test(String(location.search||''))){ CFG.TRAINING.on = false; CFG.RETRAIN.on = false; CFG.RECORDS.on = false; CFG.SCOUTING.on = false; CFG.FIXES.ET_GOALS_ONCE = false; CFG.FIXES.FREE_AGENT_COUNTERS = false; for (const k of Object.keys(CFG.QB5E)) CFG.QB5E[k] = false; CFG.START_YOUTH = false; }   // the same for the rules of 1.8.0: tactics as they are, training as it was
if (typeof location!=='undefined' && location && /[?&]rules=qb5d(&|$)/.test(String(location.search||''))){ for (const k of Object.keys(CFG.QB5E)) CFG.QB5E[k] = false; CFG.START_YOUTH = false; }   // a test switch: the rules approved at Q-b5d, without the starting youth players
if (typeof module!=='undefined') module.exports = Engine;

