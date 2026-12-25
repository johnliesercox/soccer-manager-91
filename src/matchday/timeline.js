// ============================================================================
//  Matchday: timeline builder
//  Produces the event list for a presentation. The anchors (kick-off, goals,
//  cards, half-time, full-time, extra time, penalties) come straight from the
//  official record. Everything between them is illustrative choreography:
//  possession spells, passes, crosses, chances that are saved, missed, blocked
//  or hit the woodwork, corners, tackles and interceptions. All of it is
//  generated from the presentation's own seed, so the same match always plays
//  the same way, and the game's random generator is never touched.
//
//  Positions are absolute pitch coordinates (0..1). Home attack towards x=1 in
//  the first half and towards x=0 in the second half and extra time.
//
//  Timing convention: an event's matchSecond is the moment it RESOLVES. For an
//  event with from/to/duration (passes, shots, goals) the ball leaves `from` at
//  matchSecond - duration and arrives at `to` at matchSecond. So a GOAL's
//  matchSecond is the instant the ball crosses the line, which is when the
//  score changes and the commentary line fires.
//
//  Passes are aimed at where a teammate actually stands (the shared team-shape
//  model in schema.js), so the scene never has to make anyone sprint across
//  the pitch to meet the ball.
//
//  Chances (Phase 3, Milestone 3): a possession spell either stays in midfield
//  and ends with a turnover (an interception, a tackle, a clearance), or it
//  reaches the final third and becomes a chance: an approach (a through ball,
//  a cross from the flank, a cut-back, a shot from range, a corner), a finish
//  (kick, first-time, volley, header) and an outcome (caught, parried with a
//  rebound, wide, over, post, bar, blocked, cleared off the line, cut out
//  before the shot, a last-ditch tackle). How many chances a match gets is a
//  budget drawn from its official goals and cards plus the seed, so a quiet
//  match stays quiet. An official goal ends a scripted spell whose finish is
//  one of several kinds (through ball, cross and header, corner and header,
//  volley, rebound, solo run, long shot); the scorer always applies the final
//  touch and the ball crosses the line at the official second.
// ============================================================================
(function(root){
  const MD = root.Matchday; const EV = MD.EVENT; const P = MD.PERIODS;
  const POST_Y = 3.66/68;          // half the goal width, normalised across the pitch
  // the corner spot: 0.6 m in from each line, inside the one-metre quarter circle (the laws want the ball within the arc)
  const CORNER_AX = 1 - 0.6/105, CORNER_Y = 0.6/68;
  const cornerY = side => side < 0.5? CORNER_Y : 1 - CORNER_Y;   // the flag on the side the ball went out
  const BAR_Z = 2.44/3.0;          // the crossbar on the 0..1 (three metre) height channel
  const HEAD_Z = 1.75/3.0;         // a header is met at about head height
  const VOLLEY_Z = 0.55/3.0;       // a volley is struck around knee height

  function penTiming(d, F, L, collect){ const h = d.run || 0, st = d.style;
    const runLen = st==='driven'? 4.2 + 3.6*h/100 : st==='dink'? 3.0 + 1.5*h/100 : (h % 4===0? 1.8 + 0.8*h/100 : 2.8 + 2.4*h/100);
    const fast = st==='driven' && runLen > 5, runT = Math.round((fast? runLen/4.6 + 0.55 : runLen/2.6 + 0.5)*10)/10;
    let pause = d.pause!==undefined? d.pause : (d.tense? 3.6 : 1.8) + 1.2*((h >>> 3) % 3)/2;        // stood at the end of his run-up, waiting for the whistle (a shoot-out's kick: the timeline's own)
    const back = 0.9 + runLen/1.7;                                     // walking back to it, from the ball
    // a taker who had a long way to come for the ball: less of a wait, so that he has some three seconds to bring it to the spot
    if (collect!==undefined){ const short = (collect + 3.2) - (L - runT - pause - back - 1.4); if (short > 0) pause = Math.max(0.6, pause - short); }
    const placeTo = L - runT - pause - back, placeFrom = placeTo - 1.4;
    return { runLen, runT, fast, pause, back, placeFrom, placeTo, runFrom: L - runT, whistleAt: L - runT - 0.9 }; }
  MD.penTiming = penTiming;
  function attackDir(p, teamId, second){
    const homeDir = MD.homeDirAt(p, second);   // ends change at half-time, for extra time and at its interval
    return teamId===p.teams.home.id? homeDir : -homeDir;
  }
  // attacking-frame depth -> absolute
  function toAbs(dir, ax, y, z){ const o = { x: dir===1? ax : 1-ax, y }; if (z!==undefined) o.z = z; return o; }
  function teamName(p, teamId){ return teamId===p.teams.home.id? p.teams.home.name : p.teams.away.name; }
  function fullTimeText(p){
    const o = p.official, agg = o.aggregate;
    if (agg){
      if (o.extra) return 'Full time. Level on aggregate, so extra time.';
      const line = 'Full time. '+agg.home+'-'+agg.away+' on aggregate';
      if (agg.home===agg.away && o.winnerTeamId) return line+'. '+teamName(p, o.winnerTeamId)+' go through on away goals.';
      return line+(o.winnerTeamId? '. '+teamName(p, o.winnerTeamId)+' go through.' : '.');
    }
    if (o.extra) return 'Full time. Level, so extra time.';
    return 'Full time.';
  }
  // weighted pick: table is { key: weight }
  // ---- the tactics lean (the tactics milestone, slice 3, stage A) ----
  // How far the ILLUSTRATIVE play leans toward each side's plan. Nothing here touches an official moment, and with
  // the default plan on both sides (or no plans on the record) none of it is used: the timeline is then built exactly
  // as before, number for number. Every figure is one step of the setting (-1, 0, +1) from the middle.
  const cure = k => STYLE.cures===true || STYLE.cures===k;
  // Stage D (D-a: offsides, the trap, the linesmen, goals disallowed): on unless its switch is off, or a stage it is built on is off
  // (with an earlier stage switched off the viewer is that stage's, as the suites of each stage hold it)
  const stageDOn = () => STYLE.d!==false && STYLE.c1!==false && STYLE.b2!==false && STYLE.c2!==false && STYLE.c2c!==false && STYLE.c2d!==false;
  // Stage D, D-b (the referee consulting his linesman, appeals, contentious dismissals, confrontations): on with D-a, unless its own switch is off
  const stageDbOn = () => stageDOn() && STYLE.db!==false;
  // Stage Q, Q-b2 (John, 13 December 2026, 15:32: MATCHDAY-STAGE-Q-B2-BRIEF.md): the corrections (Q1, Q2, Q18, Q19, V10), the pace,
  // the choice of highlights and the connected passages. On unless its switch is off or a stage it is built on is off; with it off
  // the game presents every match exactly as the Q-b1 closing build did (tools/qb2-fingerprint.js against 557a20d)
  const stageQb2On = () => stageDbOn() && STYLE.dc!==false && STYLE.qb1!==false && STYLE.qb2!==false;
  // Stage Q, Q-b3 (John, 14 December 2026: MATCHDAY-STAGE-Q-B3-MEASURES.md, section 5): spectacular moments at the frequencies he
  // approved once they had been measured over 448 club seasons ("B: about 8 and 4 to 5"; "Allow a second overhead kick"; "Yes,
  // always show them"). Only how a recorded attempt is struck, and whether it is shown: the attempt, its taker, its time and its
  // outcome are the record's. On unless its switch is off or Q-b2 is off; with it off the game presents every match exactly as
  // the Q-b2 build did (tools/qb2-fingerprint.js --no-qb3 against tools/reference/qb2-programme-fingerprint.json, 1fd2643)
  const stageQb3On = () => stageQb2On() && STYLE.qb3!==false;
  // Stage Q, Q-b4 (camera and artwork; the plan, MATCHDAY-STAGE-Q-PLAN.md section 7, and John, 11 December 2026: "Rather than
  // necessarily widening the camera to include everyone, I'd like to consider whether a short, deliberate camera cut to the
  // relevant participant would provide a clearer and more engaging experience. In particular, when a goal is disallowed for
  // offside, briefly showing the linesman with his flag clearly raised"). On unless its switch is off or Q-b3 is off; with it
  // off the game presents every match exactly as the Q-b3 build did (tools/qb2-fingerprint.js --no-qb4). What it switches:
  // the camera's short cuts (scene.js shots, iso-camera.js shotOf), a man taken off drawn as he leaves and the substitute as
  // he waits (scene.js offShown), and the man a pass is for timing his run to be onside as it is played (V12; behaviour.js
  // onsideHold), which has a switch of its own for comparing, STYLE.qb4Onside = false
  const stageQb4On = () => stageQb3On() && STYLE.qb4!==false;
  const STYLE = {
    on: true,
    PASS_BASE: [3.3, 2.15, 1.3],       // passes a spell wants start from this (Short, Mixed, Direct) plus 0 to 3 (never more than PASS_MAX, and never more
                                       // than the spell has time for at STEP[0] apart): as played about 3.8, 3 and 2.3
    PASS_MAX: 6,
    PASS_PRESS: 0.55,                  // the other side's press takes this many passes off a spell (High) or adds them (Low)
    FWD: [[-0.04, 0.05], [-0.04, 0.14], [0.14, 0.46]],          // how far forward a pass looks (share of the pitch): Short, Mixed, Direct
    FWD_CHANCE: [[0.07, 0.15], [0.08, 0.2], [0.12, 0.26]],     // the same in a spell that is heading for a chance
    WIDTH: [0.08, 0.3, 0.4],            // how far across a pass looks
    PRESS_FWD: [1.35, 1, 0.55],         // the other side's press: how much of that forward look survives (Low, Normal, High)
    END: [[0.34, 0.62], [0.4, 0.75], [0.44, 0.85]],             // how a spell dies against a Low, Normal, High press: below the first an interception, below the second a tackle, else a clearance
    LONG: [0.04, 0.5, 0.95],            // in front of goal and short of the area: shoot from range rather than thread it (Work it in, Balanced, On sight)
    LONG_DEEP: [0, 0, 0.95],           // nearer in but still outside the area (short of AREA): shoot from there rather than work it. Inside the area nothing changes
    AREA: 1 - 16.5/105,                // the edge of the penalty area, as a share of the pitch from the side's own line
    LONG_WIDE: [0, 0, 0.5],            // out wide: cut in and shoot rather than cross
    CROSS: [0.5, 0.7, 0.7],            // out wide: cross rather than cut back
    LAY_LEAN: [0.35, 0],                // stage B2: the share of lay-offs (to a man with a recorded shot left) played the side's way: into the area working it in, back to range on sight
    WORK_TO: 0.865, WORK_REACH: 0.035,  // Work it in: a through ball for a runner short of the area is played up to this much beyond him, to this depth (share of the pitch)
    SPELL: 18,                         // seconds an ordinary spell lasts at half the ball each; a side's spells last this times twice its possession
    SPELL_K: [0.97, 1, 1.1],          // and this, by passing style, so that the time each side has the ball does not follow how many passes it makes
    PACE: [1.12, 1, 0.95],             // and both sides' spells this much longer or shorter for each side's passing style (the same for both, so it moves nobody's share): patient football has fewer, longer spells
    // ---- stage B: where the side WITHOUT the ball stands (read by behaviour.js; the timeline does not use these) ----
    shape: true,                       // false: the players stand as they did at stage A whatever the pressing
    cures: true,                       // false: the play between the official moments is scripted as it was before Milestone 4 Stage A2 (the
                                       // three cures below switched off), which is how the tests show that nothing else in the script has moved.
                                       // 'A', 'B' or 'C' switches on that cure alone (the corner never taken, the goal kick, the corner taker)
    b2: true,                          // false: Milestone 4 Stage B2 switched off: the record's direct free kicks and shots are not read, a booking's
                                       // foul may fall inside the area, and the play is scripted as before B2 (which is how the tests show that the
                                       // approved pictures of every earlier stage are still there underneath)
    LINE: [-0.045, 0, 0.045],          // its outfield players stand this much deeper or higher (Low, Normal, High): 4.7 m of a 105 m pitch.
                                       // The shift comes in as the side's shape turns from attacking to defending (2.5 s, as always)
    LINE_FROM: 0.2, LINE_OVER: 0.25,   // and fades out near its own goal: none with the ball inside 0.2 of the pitch from its line, all of it beyond 0.45
    STAND_OFF: 0.62,                   // a Low press does not send a man to the ball beyond this (the far 38% of the pitch): it keeps its shape
    CLOSE_HI: 5,                       // a High press: the nearest man goes to the ball at a run from this many metres (others: only beyond 14, a jog inside)
    KEEP: 4.5,                         // before a goal's build-up: with more than this many seconds in hand the scoring side plays one more pass among themselves
    // ---- stage C1: running with the ball and taking men on (John, 6 December 2026). Presentation only: the record is never read
    // differently, and the script's own numbers are drawn as before (these come from a source of their own), so with c1 false
    // the match is scripted exactly as at the close of Stage B ----
    c1: true,
    CARRY: [0.36, 0.5, 0.62],          // the share of the balls a man receives in open play that he runs with before passing (Short, Mixed, Direct)
    CARRY_ROLE: { DEF: 0.55, MID: 1, FWD: 1.25 },
    CARRY_V: [3.8, 6.4],               // how fast he runs with it (m/s): a jog to a run; a forward in space nearer the top
    CARRY_MAX: 24,                     // metres, at most, in one run
    TAKEON: [0.2, 0.26, 0.32],          // the share of those runs that set out to take a man on (Short, Mixed, Direct); about half meet one (the scene draws those)
    TAKEON_ROLE: { DEF: 0.35, MID: 1, FWD: 1.35 },
    TACKLED: [0.18, 0.22, 0.26],       // the share of the spells that die to a tackle in which the man on the ball has run at his marker first
    // ---- stage C2b: throw-ins and long throws (John, 6 December 2026). Presentation only, from a source of numbers of their own: with c2
    // false the match is scripted exactly as at the close of C1. A throw-in is drawn where a spell already ends on the flank (a pass cut
    // out wide, or a clearance), the side that has it next taking it; a long throw is a cross the match was making anyway, or a throw in
    // the last third that the defence heads clear: never a chance the record does not have ----
    c2: true,
    OUT_INT: 0.35,                     // the share of passes cut out on the flank that go out of play instead, for the other side's throw
    OUT_CLR: 0.45,                     // the share of clearances towards the flank that go out, for a throw to the side that had the ball
    LONG_THROW: 0.15,                  // of those throws in the last third, the share thrown long into the box (the defence heads them clear); 0.55 at C2b, fewer since (John, 22:17)
    LONG_MAX: 3,                       // at most three long throws a match (John, 6 December 2026, 22:17)
    // ---- stage C2c: finishes and headers (John, 6 December 2026, 22:17). How each recorded shot is struck, from what is around it: where
    // the ball comes from and at what height, where the man is, which way it goes. Presentation only, from numbers of its own: the
    // shooter, the time, the outcome and the record's technique (kick, first-time, volley, header) never change; with c2c false
    // (or c2) the shots are drawn as at C2b ----
    c2c: true,
    c2fix: true,                       // a correction made at C2c to the play between the recorded moments: a clearance from midfield lands short of the other side's goal line (off with c2c to see C2b's viewer exactly)
    DIVE_HEAD: 0.17,                   // of headers met within 13 m of goal from a cross or a pass, the share where the ball comes in low and is met diving
    BIKE: 0.2,                         // of volleys within 16 m from a ball coming across him (70 degrees or more), the share met overhead
    BIKE_GOAL: 0.35,                   // and for a volley the record makes a goal, that share times this (an overhead kick goes in less often than a volley)
    CHIP: 0.22,                        // of shots through on goal (a pass played to him, 11 to 20 m out, not wide of the posts) that go in, over, wide or onto the bar, the share chipped over a keeper who comes out
    SPECTACULAR_MAX: 2,
    // ---- Stage Q, Q-b3 (John, 14 December 2026). The same three shares as he approved them, and how many of a match's two
    // spectacular moments may be overhead or bicycle kicks. A club's season (about 34 matches, by either side) had 3.6 diving
    // headers and 1.5 overhead or bicycle kicks with the values above; with these, about 8 and 4 to 5. The limit of two moments
    // a match (SPECTACULAR_MAX) and the chip's share are as they were. With qb3 false the values above are used, as at Q-b2
    QB3: { DIVE_HEAD: 0.40, BIKE: 0.5, BIKE_GOAL: 0.6, BIKES_MAX: 2 },
    // ---- stage C2d (John, 7 December 2026, 10:08): goalkeeping, two celebrations and the kick contacts. With c2d false the viewer is
    // exactly C2c's (tools/c1-off-fingerprint.js c2doff, against the C2c closeout ad7a206)
    c2d: true,                // at most two spectacular moments a match (a diving header, an overhead kick), and one overhead kick (John, 16:19)
    THROW_CROSS: 0.5,                  // the share of the match's crosses from the flank that come instead from a long throw (the cross is blocked out first): a long throw as part of an attacking chance the match was making anyway (0.15 at C2b)
    STEP: [4, 9],                      // the shortest and longest time between passes. The shortest is what it is with no lean: at 2.8 a man was asked to
                                       // receive before he could get there about three times as often (receives drawn over a metre from the ball: 92 in 55,900 against 34)
  };
  // ---- Stage Q, Q-b2: connected passages (John, 13 December 2026, 15:32; MATCHDAY-STAGE-Q-B2-BRIEF.md, section 6) ----
  // "1. Free kicks delivered into the penalty area, leading to headers, volleys, saves or clearances. 2. Ordinary attacking throw-ins
  // leading to crosses or shots. 3. Rebounds, deflections, second attempts and goalmouth scrambles. 4. Players beating defenders and
  // then creating or taking a chance. 5. Counterattacks following tackles or interceptions. 6. Varied corner sequences, including
  // near-post flick-ons, far-post deliveries and second balls." "I want these passages to develop naturally rather than become a new
  // collection of repetitive scripted sequences." "The connected passages must not manufacture additional shots, goals, assists,
  // cards, injuries or substitutions."
  // Each is put together from what the picture already does (a pass, a run with the ball, a man taken on, a cross, a header, a shot
  // and what follows it), so each varies as those do; what is new is that they follow one from another as one passage. Every attempt
  // in one is drawn by shoot(), as every attempt always was: it is one of its taker's recorded shots or it is not drawn. How often
  // each is tried (each from Q-b2's own numbers; the appetite is the match's own for chances, so the passages take the place of
  // some of the chances it was making, they are not added to them):
  const QB2_STYLE = {
    COUNTER: 0.35,                     // a ball won in a side's own half or in midfield becomes a break: this many times the match's appetite for a chance at that moment
    TAKEON: 0.3,                       // the share of chances in which the man on the ball takes on his defender first
    THROW: 7,                          // a throw-in won in the last third (and not thrown long) is worked into a cross or a shot: this many times the appetite
    THROW_TACKLE: 0.3,                 // of tackles on the flank in the last third, the share that put the ball out for the attacking side's throw
    SECOND: 0.45,                      // of shots blocked close in (and not put behind), the share that drop loose in the box: struck again, or hacked clear
    FK_CARD: 0.75,                     // of bookings for a foul within reach of the box, the share whose free kick is delivered into it
    FK_OPEN: 0.13,                     // the share of chances that begin with the man on the ball fouled, and the free kick delivered
    CORNER: { near: 0.3, far: 0.28, second: 0.17 },   // corners: to the near post; beyond the far post; cleared to the edge and struck back. The rest as before
    // and the record's goals: a goal is the record's whatever its build-up, so some are given these passages too
    GOAL_BREAK: 0.45,                  // of open-play goals whose side must first win the ball back, the share scored on the break (a through ball, a run through, or a shot from range)
    GOAL_TAKEON: 0.5,                  // of goals a man runs through to score, the share in which he beats a defender on the way
    GOAL_FK: 0.35,                     // of goals headed or volleyed in from a cross, the share whose cross is a free kick delivered (the man on the ball is fouled first)
    THROW_CROSS: 0.7,   // the share of the crosses open to it that come from a long throw instead (0.5 before Q-b2, when more crosses were open to it)
    GOAL_CORNER: { near: 0.3, far: 0.25 },   // of goals headed in from a corner: flicked on at the near post for the scorer; or the scorer at the far post from a deep corner
  };
  const plain = t => !t || (!t.m && !t.p && !t.r && !t.s);
  const leans = p => !!(STYLE.on && p.tactics && p.tactics.home && p.tactics.away && !(plain(p.tactics.home) && plain(p.tactics.away)));

  function pickWeighted(rnd, table){
    let total = 0; for (const k in table) total += table[k];
    let r = rnd()*total; for (const k in table){ r -= table[k]; if (r <= 0) return k; }
    return Object.keys(table).pop();
  }

  function build(p, inner){
    // Two passes when the play leans. The first is the timeline exactly as it has always been built; from it comes each
    // goal's passport: the kind of goal it is, the technique of its finish, the second its scripted build-up began and
    // where the random sequence stood there. The second pass leans the illustrative play between the official moments
    // and plays every goal to its passport, so a headed goal from a corner is a headed goal from a corner whatever the
    // plans. With the default plan on both sides there is one pass, and it is the first.
    const lean = !inner && leans(p);
    const passports = lean? (() => { const log = {}; build(p, { log }); return log; })() : null;
    const log = inner? inner.log : null;
    const TAC = lean? p.tactics : null;
    const planOf = team => team===p.teams.home.id? TAC.home : TAC.away;
    // (Stage Q, Q-b2: the side's shooting plan, for the passages that end in a shot. A side that shoots on sight shoots from the edge
    // of the area at the end of a break, past a defender or from a throw worked inside; a side that works it in takes it on into the
    // area. As for every other chance, and so that the plans show in the passages as they do in the rest. No plans: the middle)
    const shootPlan = team => TAC? (planOf(team).s || 0) : 0;
    const shareOf = team => team===p.teams.home.id? TAC.possession : 1 - TAC.possession;
    const rnd = MD.seededRandom(p.seed);
    const QB2 = stageQb2On();   // Stage Q, Q-b2: its corrections and passages draw their numbers from a source of their own (qrng below), so the script's own are drawn as before
    const r = (a,b) => a + rnd()*(b-a);
    const headZ = () => r(2.0, 2.45)/3.0;   // the height a header is met at: above a standing head, so he jumps for it (the renderer's jump meets it)
    const ri = (a,b) => Math.floor(r(a,b+1));
    const H = p.teams.home.id, A = p.teams.away.id;
    const other = t => t===H? A : H;
    // ---- Stage S, S-d: a match with the substitution rules on is built a half at a time (p.subs.range; capture.js). Who is on
    // the pitch follows the record: a substitute only from the moment he comes on, a man taken off or carried off never again.
    // offNow holds those not on the pitch; roleNow a man's place when it is not the one he started in (an outfield man in goal).
    const SUB = (p.subs && p.subs.range && STYLE.subs!==false)? p.subs : null, PART = SUB? SUB.part : 0, R0 = SUB? SUB.range[0] : 0;
    const offNow = new Set(), roleNow = {};
    if (SUB){ const m0 = R0/60; for (const pl of p.players){ const sp = SUB.spans[pl.id]; if (!sp || !(sp[0] <= m0 && sp[1] > m0)) offNow.add(pl.id); } }
    const anchors = MD.formationAnchors(SUB? p.players.filter(x => !offNow.has(x.id)) : p.players);
    if (SUB) for (const pl of p.players) if (!anchors[pl.id]) anchors[pl.id] = { x: 0.5, y: 0.5 };   // (a substitute's place is the man's he replaces, given when he comes on)
    const byTeam = { [H]: p.players.filter(x=>x.teamId===H), [A]: p.players.filter(x=>x.teamId===A) };
    const sentOff = new Set();
    if (SUB && PART===2) for (const c of p.official.cards) if (c.card==='red' && c.minute <= 45 && c.playerId) sentOff.add(c.playerId);
    const onPitch = teamId => byTeam[teamId].filter(x=>!sentOff.has(x.id) && !offNow.has(x.id));
    const byId = {}; for (const pl of p.players) byId[pl.id] = pl;
    const PX = 105, PY = 68;
    // the man in goal: the keeper, or, once he has been sent off, the defender who takes the gloves (the same man the
    // scene puts there), so a dismissed keeper is never asked to make a save
    const roleIs = pl => roleNow[pl.id] || pl.role;
    const gkOf = teamId => { const on = onPitch(teamId); return on.find(x=>roleIs(x)==='GK') || on.find(x=>roleIs(x)==='DEF') || on[0] || byTeam[teamId][0]; };
    const roleOf = pl => (roleIs(pl)!=='GK' && gkOf(pl.teamId)===pl)? 'GK' : roleIs(pl);
    const clampAx = v => Math.max(0.03, Math.min(0.97, v));
    const clampY = v => Math.max(0.05, Math.min(0.95, v));

    // where a player of `teamId` stands, in that team's attacking frame, given the ball's depth in the same frame
    const standing = (pl, bAx, bY) => MD.shapePos(anchors[pl.id], pl.role, bAx, bY);
    // nearest on-pitch teammate to a point in the team's frame (optionally excluding one player and the keeper)
    function nearest(teamId, ax, y, bAx, bY, exclude, allowGK){
      let best = null, bd = Infinity;
      for (const pl of onPitch(teamId)){
        if (exclude && pl.id===exclude.id) continue;
        const role = roleOf(pl); if (role==='GK' && !allowGK) continue;
        const s = standing(pl, bAx, bY); const d = Math.hypot(s.x-ax, s.y-y) + (role==='GK'? 0.3 : 0);
        if (d<bd){ bd = d; best = pl; }
      }
      return best || onPitch(teamId)[0] || null;
    }
    // a defender of `teamId` near a point given in the OPPONENTS' attacking frame
    const defenderNear = (teamId, oppAx, y, exclude) => nearest(teamId, 1-oppAx, y, 1-oppAx, y, exclude, false);
    // the same, for a man who must be at the point (absolute) by a given second: the nearest by formation who can get there
    const nearestAt = (teamId, ax, y, bAx0, bY0, abs, at, exclude) => {
      const list = onPitch(teamId).filter(pl => roleOf(pl)!=='GK' && !(exclude && pl.id===exclude.id)).map(pl => ({ pl, d: (() => { const st = standing(pl, bAx0, bY0); return Math.hypot(st.x-ax, st.y-y); })() })).sort((a,b)=>a.d-b.d);
      const ok = list.find(o => reachable(o.pl, abs, at)); return ok? ok.pl : (list[0]? list[0].pl : null);
    };
    const defenderNearAt = (teamId, oppAx, y, abs, at) => nearestAt(teamId, 1-oppAx, y, 1-oppAx, y, abs, at, null);
    // The man who takes a corner: the nearest by formation, as before, who can be at the flag when the corner is given.
    // He sets off when the ball goes dead (nobody runs to a flag for a corner that has not been given), from where an
    // event last put him if that was in the eight seconds before, else from where the formation stands him. (He used to
    // be judged able to reach it at a flat seven metres a second from the moment he last touched the ball, so a man on
    // the far side could be named and was drawn sprinting across the pitch, still metres off when the corner was given.)
    // The choice is left exactly as it was wherever the man it names can be there.
    // When nobody can make it, the man with the least ground to cover. `far` is that ground in metres.
    const CORNER_RUN = 8, CORNER_START = 0.3, CORNER_NEAR = 3;   // as the scene draws it: he sets off three tenths of a second after the ball is dead and sprints at eight metres a second
    const cornerTaker = (teamId, cy, abs, deadAt, givenAt, exclude) => {
      const was = nearestAt(teamId, CORNER_AX, cy, 0.9, cy, abs, givenAt + 1, exclude);       // the choice as it always was
      if (!cure('C') || !was) return { pl: was, far: 0 };
      // the ground a man has to cover, where it is known (an event put him somewhere in the eight seconds before the ball
      // went dead); a man no event has placed is where the formation has him, near enough, as before
      const farOf = pl => { const li = seenAt[pl.id]; return (li && deadAt - li.t <= 8)? Math.hypot((li.x - abs.x)*PX, (li.y - abs.y)*PY) : 0; };
      const room = CORNER_RUN*Math.max(0, givenAt - deadAt - CORNER_START) + CORNER_NEAR;
      if (farOf(was) <= room) return { pl: was, far: farOf(was) };                             // he can be there: nothing changes
      const list = onPitch(teamId).filter(pl => roleOf(pl)!=='GK' && !(exclude && pl.id===exclude.id)).map(pl => { const st = standing(pl, 0.9, cy); return { pl, d: Math.hypot(st.x - CORNER_AX, st.y - cy), far: farOf(pl) }; }).sort((a, b) => a.d - b.d);
      const ok = list.find(o => o.far <= room) || list.slice().sort((a, b) => a.far - b.far)[0];
      return { pl: ok.pl, far: ok.far };
    };

    let n = 0; const events = []; let chanceSeq = 0, chanceId = null;
    const add = e => { e.id = 'ev-'+(++n); if (chanceId && e.chanceId===undefined) e.chanceId = chanceId; events.push(e); return e; };
    const official = (type, second, extra) => add(Object.assign({ type, matchSecond: second, provenance:'official' }, extra||{}));
    // where each man was last put by an event (the pitch point and the second), so that a man picked to win or clear the
    // ball a moment later is one who can be there: the formation says where he should stand, not where he just was
    const lastAt = {};
    // seenAt is the same record without one kind of entry that is not true: "the man on the ball when someone else took it
    // is where it was taken" holds for a tackle, but after he has crossed or passed it the ball is taken where it lands,
    // not where he stands (a corner's taker was put in the goalmouth where his cross was headed clear, and so judged close
    // to the other flag). lastAt keeps every entry, as it always has, for the rules that have always read it; the corner
    // taker's rule reads seenAt.
    const seenAt = {}; let launchedBy = null;
    const noteAt = (id, pt, t, unsure) => { if (id && pt && pt.x!==undefined){ lastAt[id] = { x: pt.x, y: pt.y, t }; if (!unsure) seenAt[id] = lastAt[id]; } };
    const illus = (type, second, extra) => {
      const e = add(Object.assign({ type, matchSecond: second, provenance:'illustrative' }, extra||{})); const t0 = second - (e.duration||0);
      noteAt(e.playerId, e.from||e.at, t0); noteAt(e.toPlayerId, e.to, second);
      if (carrier && carrier.id!==e.playerId) noteAt(carrier.id, e.from||e.at, t0, launchedBy===carrier.id);     // the man on the ball when someone else took it: he is there until then
      launchedBy = (e.from && e.duration && e.playerId)? e.playerId : null;           // he has sent the ball away: it is no longer where he is
      return e;
    };
    // (Stage Q, Q-b2, Q18's second exception: a man judged able to be there at a flat seven metres a second from the instant he last
    // touched the ball was picked to win it sixteen metres away 2.9 s after his own pass, and was drawn kicking it from 0.76 m off.
    // With Q-b2 he is allowed the time to turn and get going: 6.2 m/s after seven tenths of a second.)
    const reachable = (pl, abs, at) => { const li = lastAt[pl.id]; if (!li || at - li.t > 8) return true; const d = Math.hypot((li.x - abs.x)*PX, (li.y - abs.y)*PY); return QB2? d <= 6.2*Math.max(0, at - li.t - 0.7) + 2 : d <= 7*Math.max(0, at - li.t) + 1.5; };
    // (Stage Q, Q-b2: in a passage things follow one another within a second or two, so the defender named to block, clear or
    // tackle next must be one who is free to be there: not the man who has that instant headed the corner out eight metres away.
    // A man an event has put somewhere in the last few seconds can be where he is wanted only if it is close: a stride or two,
    // and four and a half metres for each second after the first. The nearest such man by the side's shape; if there is none,
    // the man the script always chose.)
    const freeFor = (pl, abs, at) => { const li = lastAt[pl.id]; if (!li || at - li.t > 6) return true; return Math.hypot((li.x - abs.x)*PX, (li.y - abs.y)*PY) <= 1.5 + 4.5*Math.max(0, at - li.t - 1.0); };
    const defenderFree = (teamId, oppAx, y, abs, at, exclude) => { const list = onPitch(teamId).filter(pl => roleOf(pl)!=='GK' && !(exclude && pl.id===exclude.id)).map(pl => { const st = standing(pl, 1 - oppAx, y); return { pl, d: Math.hypot(st.x - (1 - oppAx), st.y - y) }; }).sort((a, b) => a.d - b.d);
      const ok = list.find(o => freeFor(o.pl, abs, at)); return ok? ok.pl : (list[0]? list[0].pl : null); };
    const beginChance = () => { chanceId = 'ch-'+(++chanceSeq); return chanceId; };
    const endChance = () => { chanceId = null; };

    // ---- official anchors ----
    const anchorsList = [];
    const minuteStart = (minute, period) => period==='extraTime'? P.regulation.end + (Math.max(91, minute)-91)*60 : (minute-1)*60;
    const periodCap = period => (period==='extraTime'? P.extraTime.end : PART===1? P.regulation.half : P.regulation.end) - 5;
    // the earliest a goal may be placed: inside its minute, and never within a build-up of a restart
    const periodStart = sec => sec>=P.extraTime.half? P.extraTime.half : sec>=P.regulation.end? P.regulation.end : sec>=P.regulation.half? P.regulation.half : 0;
    const goalLo = (minute, period) => { const ms = minuteStart(minute, period); return Math.max(ms + 2, periodStart(ms) + 26); };
    // ---- stage B2: the match's direct free kicks, from its record (official.setPieces; nothing on a record without them) ----
    // A free kick that was scored is one of the official goals: that goal is played as a free kick. One that was not scored
    // has a second of its own inside its minute (the record keeps its minute clear of goals and of other cards). A card the
    // record ties to a free kick is the card for its foul, where the two can be shown as one incident (see `tied` below).
    const B2ON = STYLE.b2!==false;
    const FKS = B2ON? (p.official.setPieces || []).filter(e => e.kind==='fk' && byId[e.takerId] && byId[e.foulerId]) : [];
    const fkOfGoal = {}, fkOfCard = {};
    for (const e of FKS){ if (e.outcome==='goal'){ const g = p.official.scorers[e.goal]; if (g) fkOfGoal[g.eventId] = e; } const c = e.card >= 0? p.official.cards[e.card] : null; if (c) fkOfCard[c.eventId] = e; }
    // ---- stage B3: the match's penalties, from its record ----
    // As the free kicks: a penalty that was scored is one of the official goals, played as a penalty; one that was not has a
    // second of its own in its minute. A card the record ties to a penalty is the card for its foul, shown with it.
    const B3ON = B2ON && STYLE.b3!==false;
    const PKS = B3ON? (p.official.setPieces || []).filter(e => e.kind==='pen' && byId[e.takerId] && byId[e.foulerId]) : [];
    const penOfGoal = {}, penOfCard = {};
    // how a penalty is taken, the same every time the match is built: its own number, how hard it is struck, and how long
    // from the foul to the kick (longer when it matters: the last quarter of an hour or extra time with a goal in it at most)
    const penHash = e => MD.hashString(p.matchId + ':pen:' + e.minute + ':' + e.takerId) >>> 0;
    const penStyleOf = e => { const h = penHash(e), col = e.aim % 3, u = (h >>> 4) % 100;
      if (e.outcome==='goal' && col===1 && e.dive!==1 && e.aim < 3 && u < 45) return 'dink';   // down the middle as the keeper goes: chipped softly (Panenka's, 1976)
      if (e.outcome==='wide' && e.aim===1) return 'driven';                                       // blazed over
      return u < 55? 'placed' : 'driven'; };
    const penDurOf = e => { const st = penStyleOf(e), h = penHash(e); return st==='dink'? 1.1 : st==='placed'? 0.6 + 0.1*((h >>> 7) % 2) : 0.5; };
    const penTense = e => { let d = 0; for (const s of p.official.scorers) if (s.minute < e.minute || (s.minute===e.minute && e.outcome!=='goal')) d += s.teamId===e.teamId? 1 : -1; return (e.minute >= 75) && Math.abs(d) <= 1; };
    const penWaitOf = e => 20 + penHash(e) % 3 + (penTense(e)? 5 : 0);
    for (const e of PKS){ if (e.outcome==='goal'){ const g = p.official.scorers[e.goal]; if (g) penOfGoal[g.eventId] = e; } const c = e.card >= 0? p.official.cards[e.card] : null; if (c) penOfCard[c.eventId] = e; }
    // (a goal from the penalty spot needs its foul, its award and its wait after a kick-off: no earlier than 46 s into a half)
    for (const s of p.official.scorers){ const pen = penOfGoal[s.eventId] || null, ms = minuteStart(s.minute, s.period), lo = pen? Math.min(ms + 58, Math.max(goalLo(s.minute, s.period), periodStart(ms) + 46)) : goalLo(s.minute, s.period);
      anchorsList.push({ kind:'goal', second: Math.min(Math.max(ms + 30, lo), periodCap(s.period)), lo, cap: periodCap(s.period), s, fk: fkOfGoal[s.eventId] || null, pen }); }
    // (Stage Q, Q-d3, Q63; John, 24 December 2026: "the graphical presentation follows the authoritative match record throughout extra
    // time". A card is put in the period its minute belongs to, as every other event is. Every card used to be put within the ninety
    // minutes, so a man the record sends off after his goal in extra time was shown going off before extra time began.)
    for (const c of p.official.cards){ const per = c.minute > 90 && p.official.extra? 'extraTime' : 'regulation', ms = minuteStart(c.minute, per); anchorsList.push({ kind:'card', second: Math.min(ms + 15, periodCap(per)), lo: ms + 2, cap: periodCap(per), c }); }
    for (const e of FKS) if (e.outcome!=='goal'){ const per = e.minute > 90? 'extraTime' : 'regulation', ms = minuteStart(e.minute, per); anchorsList.push({ kind:'fk', second: Math.min(ms + 42, periodCap(per)), lo: Math.max(ms + 26, periodStart(ms) + 36), cap: periodCap(per), fk: e }); }
    for (const e of PKS) if (e.outcome!=='goal'){ const per = e.minute > 90? 'extraTime' : 'regulation', ms = minuteStart(e.minute, per); const lo = Math.min(ms + 58, Math.max(ms + 30, periodStart(ms) + 46)); anchorsList.push({ kind:'pen', second: Math.min(Math.max(ms + 44, lo), periodCap(per)), lo, cap: periodCap(per), pen: e }); }
    // ---- Stage D, D-a: the record's offsides and goals disallowed (official.incidents), each in its own minute ----
    // An offside needs its pass and the free kick after it; a goal disallowed its build-up, the ball in the net and the decision,
    // as a goal does. Only those of the man the record names, on the pitch then; with Stage D off there are none.
    const DON = stageDOn() && Array.isArray(p.official.incidents);
    const INCS = DON? p.official.incidents.filter(e => byId[e.playerId] && (!SUB || (PART===1? e.minute <= 45 : e.minute > 45))) : [];
    for (const e of INCS){ const per = e.minute > 90? 'extraTime' : 'regulation', ms = minuteStart(e.minute, per);
      if (e.kind==='offside') anchorsList.push({ kind:'offside', second: Math.min(ms + 26, periodCap(per)), lo: Math.max(ms + 4, periodStart(ms) + 22), cap: Math.min(ms + 56, periodCap(per)), inc: e });
      else anchorsList.push({ kind:'nogoal', second: Math.min(ms + 32, periodCap(per)), lo: Math.max(ms + 6, periodStart(ms) + 28), cap: Math.min(ms + 54, periodCap(per)), inc: e }); }
    // ---- Stage D, D-b: the record's appeals, consultations and confrontations (official.drama) ----
    // A penalty appeal turned down has a minute of its own and its build-up, the challenge in the area and the appeal (and, asked
    // about, the referee going to his linesman while the goalkeeper holds the ball). A consultation or a confrontation belongs to an
    // official decision of the record: the penalty, the red card, the goal that stands, the goal disallowed, each still at the
    // record's own minute and second; the consultation or confrontation comes before it (a goal's after it, before the kick-off).
    const DBON = DON && stageDbOn() && Array.isArray(p.official.drama);
    const DRS = DBON? p.official.drama.filter(e => byId[e.playerId] && (!SUB || (PART===1? e.minute <= 45 : e.minute > 45))) : [];
    const consultPen = new Map(), dramaCard = {}, consultGoal = {}, consultInc = {};
    const CONS = 14;                     // what a consultation adds: the referee to his linesman, a word, the decision
    for (const d of DRS){ const per = d.minute > 90? 'extraTime' : 'regulation', ms = minuteStart(d.minute, per);
      if (d.kind==='appeal') anchorsList.push({ kind:'appeal', second: Math.min(ms + 28, periodCap(per)), lo: Math.max(ms + 8, periodStart(ms) + 24), cap: Math.min(ms + (d.consulted? 40 : 54), periodCap(per)), dr: d, post: d.consulted? 18 : 4 });
      else if (d.kind==='penalty'){ const e = PKS.find(x => x.minute===d.minute && x.takerId===d.playerId && !(x.card >= 0)); if (e) consultPen.set(e, d); }
      else if (d.kind==='red' || d.kind==='confrontation'){ const c = p.official.cards.find(x => x.card==='red' && x.minute===d.minute && x.playerId===d.playerId); if (c) dramaCard[c.eventId] = d; }
      else if (d.kind==='goal' && d.stood){ const g = p.official.scorers.find(x => x.minute===d.minute && x.playerId===d.playerId); if (g) consultGoal[g.eventId] = d; }
      else if (d.kind==='goal'){ const e = INCS.find(x => x.kind==='disallowed' && x.reason==='offside' && x.minute===d.minute && x.playerId===d.playerId); if (e) consultInc[e.eventId] = d; } }
    if (DBON) for (const a of anchorsList){
      if (a.kind==='card' && dramaCard[a.c.eventId] && !fkOfCard[a.c.eventId] && !penOfCard[a.c.eventId]){ const d = dramaCard[a.c.eventId], ms = (a.c.minute - 1)*60, red = d.kind==='red';
        a.dr = d; a.pre = red? 28 : 10; a.second = Math.min(ms + (red? 53 : 38), a.cap); a.lo = ms + (red? 38 : 22); }   // (the card still in its own minute, with room before it for what comes first)
      else if ((a.kind==='pen' || (a.kind==='goal' && a.pen)) && consultPen.has(a.pen)){ const per = a.pen.minute > 90? 'extraTime' : 'regulation', ms = minuteStart(a.pen.minute, per); a.consult = consultPen.get(a.pen); a.pre = CONS; a.lo = Math.max(a.lo, Math.min(a.cap, ms + 52)); a.second = Math.max(a.second, a.lo); }
      else if (a.kind==='goal' && !a.pen && !a.fk && consultGoal[a.s.eventId]){ a.consult = consultGoal[a.s.eventId]; a.post = CONS + 3; const ms = minuteStart(a.s.minute, a.s.minute > 90? 'extraTime' : 'regulation'); a.cap = Math.min(a.cap, ms + 40); a.lo = Math.min(a.lo, a.cap); a.second = Math.min(a.second, a.cap); }   // (its decision, and so the goal on the scoreboard, still in the goal's own minute)
      else if (a.kind==='nogoal' && consultInc[a.inc.eventId]){ a.consult = consultInc[a.inc.eventId]; a.post = CONS; } }
    // Stage S, S-d: play stops for a substitution or an injury: one stop for a minute's changes and injuries, after its goals and cards
    if (SUB){ const inPart = mm => PART===1? mm <= 45 : mm > 45, stops = {};
      for (const c of SUB.changes) if (c.why!=='half-time' && inPart(c.minute)) (stops[c.minute] = stops[c.minute] || { subs: [], inj: [] }).subs.push(c);
      for (const x of SUB.injuries) if (inPart(x.minute)) (stops[x.minute] = stops[x.minute] || { subs: [], inj: [] }).inj.push(x);
      for (const k of Object.keys(stops)){ const mm = +k, per = mm > 90? 'extraTime' : 'regulation', ms = minuteStart(mm, per); const st = stops[k], last = st.subs.length? (st.inj.length? 18 : 1) + 4*(st.subs.length - 1) : 0.5 + st.inj.length - 1, cap = Math.min(ms + 58 - last, periodCap(per));   // (the last change of the stop still inside its minute)
        anchorsList.push({ kind:'stoppage', second: Math.min(ms + 52, cap), lo: ms + 4, cap, stop: Object.assign({ minute: mm }, st) }); }   // late in its minute, as the engine has it (a minute's goals, cards and injuries come before its changes), and never out of it
      // a half built on its own has only its own moments (everything else is known to it only as where things stand)
      for (let i = anchorsList.length - 1; i >= 0; i--){ const a = anchorsList[i]; if (PART===2? a.lo < R0 : a.lo >= P.regulation.half) anchorsList.splice(i, 1); } }
    const big = a => a.kind==='goal' || a.kind==='fk' || a.kind==='pen' || a.kind==='nogoal' || a.kind==='appeal';       // a goal needs its build-up, a free kick its foul and its wall (Stage D: and a goal disallowed its build-up and the decision)
    const gapOf = (a, b) => gapOfD(a, b) + (DBON? (a.post||0) + (b.pre||0) : 0);   // (Stage D, D-b: room for a consultation after a goal or a goal disallowed, and for what comes before a card or a penalty)
    const gapOfD = (a, b) => (DON && (a.kind==='offside' || b.kind==='offside') && !(a.kind==='stoppage' || b.kind==='stoppage'))? Math.max(22, gapOf0(a, b)) : gapOf0(a, b);   // (Stage D: an offside needs its pass, the flag and the free kick)
    const gapOf0 = (a, b) => (a.kind==='stoppage' || b.kind==='stoppage')? ((big(a) || big(b))? 44 : 36) : (a.pen || b.pen)? 34 : (big(a) || big(b))? 28 : 12;   // stage B3: a penalty's foul, the referee's decision and the kick
    anchorsList.sort((a,b)=>a.second-b.second || (a.kind==='goal'? -1 : 1));
    // two anchors in the same minute would collide (a goal needs its build-up): pull the earlier one
    // towards the start of its minute, and only if that is not enough push the later one on
    for (let i=anchorsList.length-2; i>=0; i--){
      const a = anchorsList[i], b = anchorsList[i+1];
      const gap = gapOf(a, b);
      if (b.second - a.second < gap) a.second = Math.max(a.lo, b.second - gap);
    }
    for (let i=1; i<anchorsList.length; i++){
      const a = anchorsList[i-1], b = anchorsList[i];
      const gap = gapOf(a, b);
      if (b.second - a.second < gap) b.second = Math.min(b.cap, a.second + gap);
    }
    // the card for a free kick's foul: shown with it when the kick is the very next stop, in the same period, between 18 and
    // 40 seconds on. The card is brought on within its own minute to some 19 seconds before the kick, if nothing is in the
    // way, so that the wait for the kick is not drawn out.
    for (let i=0; i<anchorsList.length-1; i++){ const c = anchorsList[i], k = anchorsList[i+1]; if (c.kind!=='card' || !fkOfCard[c.c.eventId] || k.fk!==fkOfCard[c.c.eventId]) continue;
      if (k.second - c.second > 19){ const want = Math.min(c.c.minute*60 - 3, k.second - 19), prev = anchorsList[i-1]; if (want > c.second && (!prev || want - prev.second >= 12)) c.second = want; }
      if (k.second - c.second >= 18 && k.second - c.second <= 40 && periodStart(c.second - 16)===periodStart(k.second)){ c.tied = k.fk; k.tiedTo = c; } }
    // stage B3: the card for a penalty's foul is shown two and a half seconds after the foul, while the players protest: the card
    // is moved within its own minute to where that falls, and what cannot be had that way is taken up by the wait for the kick
    for (let i=0; i<anchorsList.length-1; i++){ const c = anchorsList[i], k = anchorsList[i+1]; if (c.kind!=='card' || !penOfCard[c.c.eventId] || k.pen!==penOfCard[c.c.eventId]) continue;
      const wantGap = penWaitOf(k.pen, k.second) + penDurOf(k.pen) - 2.5, lo = (c.c.minute - 1)*60 + 2, hi = c.c.minute*60 - 1, prev = anchorsList[i-1];
      let at = Math.max(lo, Math.min(hi, k.second - wantGap)); if (prev && at - prev.second < 12) at = Math.max(at, Math.min(hi, prev.second + 12));
      if (k.second - at > wantGap + 2) k.second = Math.max(k.lo, at + wantGap);   // the kick comes closer rather than the wait running on
      const gap = k.second - at; if (gap >= 15.5 && gap <= 30 && periodStart(at - 12)===periodStart(k.second)){ c.second = at; c.tiedPen = k.pen; k.penTiedTo = c; k.penWait = gap - penDurOf(k.pen) + 2.5; } }

    const end = PART===1? P.regulation.half : p.official.extra? P.extraTime.end : P.regulation.end;
    const breaks = [{ second: P.regulation.half, type:'half' }, { second: P.regulation.end, type:'ft' }];
    if (p.official.extra){ breaks.push({ second: P.extraTime.half, type:'ethalf' }); breaks.push({ second: P.extraTime.end, type:'etend' }); }
    if (SUB) for (let i = breaks.length - 1; i >= 0; i--) if (PART===1? breaks[i].second > P.regulation.half : breaks[i].second <= R0) breaks.splice(i, 1);

    // ---- the match's appetite for chances ----
    // Shots that are not goals: a quiet 0-0 gets a handful, a 4-3 a crowd of them. Drawn once from the official
    // record and the seed, then spent through the match so the spells between anchors know how often to go deep.
    const goalsTotal = p.official.scorers.length, cardsTotal = p.official.cards.length;
    const shotsTarget = Math.round(Math.max(4, Math.min(18, 5 + 2.2*goalsTotal + 0.6*cardsTotal + r(-3, 4))) * (p.official.extra? 1.25 : 1) * (PART===1? 0.5 : PART===2? (p.official.extra? 0.6 : 0.5) : 1));   // (Stage S, S-d: a half's share)
    let shotsSoFar = 0;
    // ---- stage B2: the shots the record has, by player ----
    // John, 5 December 2026: "Please also ensure that the remaining open-play highlights respect the recorded player and team
    // shot budgets." Every shot drawn that is not a goal is one of its taker's recorded shots: a save (or a clearance off the
    // line) one of his shots on target that were not goals, anything else one of his other shots. The penalties and free
    // kicks the record says were not scored are set aside first, shown or not. A side's shots are its players' added up, so
    // a side is within its own as well. No count is kept on a record without them (an older build): the view is as it was.
    const SH = B2ON? (p.official.shots || null) : null; const budget = {}; const ON_TARGET = { catch: 1, parry: 1, line: 1 };
    if (SH){ const goalsOf = {}; for (const s of p.official.scorers) if (s.playerId) goalsOf[s.playerId] = (goalsOf[s.playerId]||0) + 1;
      for (const pl of p.players){ const row = SH[pl.id] || [0, 0]; budget[pl.id] = { on: Math.max(0, row[1] - (goalsOf[pl.id]||0)), off: Math.max(0, row[0] - row[1]) }; }
      for (const e of (p.official.setPieces || [])) if (e.outcome!=='goal' && budget[e.takerId]){ const b = budget[e.takerId]; if (e.outcome==='saved') b.on = Math.max(0, b.on - 1); else b.off = Math.max(0, b.off - 1); } }
    // the team-mate nearest a point who has such a shot left to be shown taking (stage B2), else the man the view always chose
    const shooterNear = (team, ax, y, exclude, outcome, was) => { if (!SH || canShoot(was, outcome)) return was; let best = null, bd = Infinity; for (const pl of onPitch(team)){ if ((exclude && pl.id===exclude.id) || roleOf(pl)==='GK' || !canShoot(pl, outcome)) continue; const st = standing(pl, ax, y), d = Math.hypot(st.x - ax, st.y - y); if (d < bd){ bd = d; best = pl; } } return best || was; };
    const canShoot = (pl, outcome) => !SH || (!!pl && !!budget[pl.id] && (outcome===undefined? budget[pl.id].on + budget[pl.id].off > 0 : budget[pl.id][ON_TARGET[outcome]? 'on' : 'off'] > 0));
    // In a leaning match every goal is played as it was in the plain one (its passport), and two kinds of goal begin with
    // another man's shot. That shot is kept for him from the start, so that the play between the goals cannot use it up.
    const reserved = {};
    if (SH && passports) for (const id of Object.keys(passports)){ const lead = passports[id].lead; if (lead && budget[lead.id] && budget[lead.id][lead.k] > 0){ budget[lead.id][lead.k]--; reserved[id] = lead; } }
    let overdrawn = 0;               // shots drawn that no recorded shot was left for (a goal's own lead-up, when nobody near had one): counted, and held to nought by the tests
    const spend = (pl, outcome) => { if (SH && pl && budget[pl.id]){ const k = ON_TARGET[outcome]? 'on' : 'off'; budget[pl.id][k] = Math.max(0, budget[pl.id][k] - 1); } };
    // the match's temperament, drawn from the seed: one day the keepers have everything covered, another the woodwork
    // keeps ringing, another the defenders throw themselves at everything. Scales the outcome tables below.
    const temper = { gk: 0.75 + r(0, 0.6), wood: 0.6 + r(0, 0.9), miss: 0.75 + r(0, 0.6), block: 0.75 + r(0, 0.6) };
    const TEMPER_OF = { catch: 'gk', parry: 'gk', post: 'wood', bar: 'wood', wide: 'miss', over: 'miss', blocked: 'block', line: 'block' };
    const outcomeTable = t => { const out = {}; for (const k in OUTCOMES[t]) out[k] = OUTCOMES[t][k]*(temper[TEMPER_OF[k]]||1); return out; };

    // ---- choreography state ----
    let t = 0;                 // current match second
    let poss = H;              // team in possession
    let bAx = 0.5, bY = 0.5;   // ball, in the possession team's attacking frame
    let carrier = null;        // player on the ball
    let cornerPending = false; // a corner has just been awarded: the next spell takes it
    let cornerChance = null;   // the chance the corner belongs to (a short corner before a stop is shown with it)
    let lastKickOff = -10;
    let hardStop = end;        // the second the current run of spells must be over by (the whistle, the official goal, the card)
    let stopKind = null;       // what that stop is: 'goal', 'card', or a whistle ('half', 'ft', 'ethalf', 'etend')
    // A corner is given only when there is time to take it. Before a whistle the scheduler starts no new spell with eight
    // seconds or less to go, and before a booking the short corner is played only with more than six, so a corner whose
    // kick would fall inside that was given and never taken (the whistle, or the foul, came first). `ready` is the second
    // the corner could be kicked. (Before a goal the build-up itself takes the corner.)
    const cornerCanBeTaken = ready => !cure('A') || stopKind==='goal' || stopKind===null? true : ready < hardStop - (stopKind==='card'? 6 : 8);
    let restartHeld = null;    // the keeper has placed a goal kick and not yet taken it: the ball is dead on the spot
    const kickOff = (second, teamId, type) => {
      poss = teamId; bAx = 0.5; bY = 0.5; carrier = nearest(teamId, 0.5, 0.5, 0.5, 0.5, null, false); cornerPending = false; lastKickOff = second; restartHeld = null;
      official(type, second, { teamId, playerId: carrier? carrier.id : null, at:{x:0.5,y:0.5}, text: type===EV.KICK_OFF? (second===0? 'Kick-off.' : 'Back under way.') : type===EV.SECOND_HALF? 'Second half under way.' : second >= P.extraTime.half? 'The second period of extra time. Fifteen more minutes.' : 'Extra time. Thirty more minutes.' });
    };
    // the short pass that takes a kick-off, a beat after the whistle: to the partner standing a stride beside the taker
    // (the same man the scene places there: the forward nearest the middle), else to whoever is nearest the spot
    const kickOffTap = () => {
      const team = poss; const d0 = attackDir(p, team, lastKickOff);
      let partner = null, best = 9; for (const x of onPitch(team)){ if (roleOf(x)!=='FWD' || (carrier && x.id===carrier.id)) continue; const d = Math.abs(anchors[x.id].y - 0.5); if (d < best){ best = d; partner = x; } }
      const tgt = partner? { pl: partner, ax: 0.5 - 1.2/PX, y: 0.5 + (anchors[partner.id].y >= 0.5? 1 : -1)*1.6/PY } : receiverFor(team, 0.47, 0.5, null);
      passFrom(team, d0, tgt, lastKickOff + 1.0, 0.8);
      return lastArrival + CONTROL_BEAT;
    };
    const turnover = (ax, y) => { poss = other(poss); bAx = 1-ax; bY = y; carrier = nearest(poss, bAx, bY, bAx, bY, null, true); restartHeld = null; };
    // the other side takes the ball at a point given in the current side's frame, with a named new carrier
    const turnoverTo = (ax, y, pl) => { poss = other(poss); bAx = 1-ax; bY = y; carrier = pl || nearest(poss, bAx, bY, bAx, bY, null, true); restartHeld = null; };

    // a pass from the current carrier to `target` (see receiverFor), arriving at second + dur
    let lastArrival = -10, arrivedAt = null;   // (arrivedAt: where the last pass reached its man, stage C1)
    const CONTROL_BEAT = 1.5;   // seconds a receiver keeps the ball before he can play it again
    const passFrom = (team, dir, target, second, dur, extra, exactArrival) => {
      const text = (carrier && rnd()<0.3)? (target.ax>0.75? carrier.name+' finds '+target.pl.name+' in the box.' : target.ax-bAx>0.12? carrier.name+' plays it forward to '+target.pl.name+'.' : carrier.name+' to '+target.pl.name+'.') : null;
      const arrival = exactArrival? Math.round((second + dur)*10)/10 : Math.ceil(second + dur);   // a scripted ball lands to the tenth
      const ex = Object.assign({}, extra||{}); if (ex.text!==undefined){ ex.say = ex.text; delete ex.text; }
      illus(EV.PASS, arrival, Object.assign({ teamId: team, playerId: carrier? carrier.id : null, toPlayerId: target.pl.id, from: toAbs(dir, bAx, bY), to: toAbs(dir, target.ax, target.y), duration: dur, say: text }, ex));   // ceil: the ball never leaves before the spell (or a restart) begins
      bAx = target.ax; bY = target.y; carrier = target.pl; lastArrival = arrival; restartHeld = null; arrivedAt = { ax: target.ax, y: target.y };
      return arrival;
    };
    // choose a receiver near a desired point (team frame) and aim the pass at where he stands
    // the nearest teammate to a point who is not standing well behind the ball (so a build-up towards goal goes forward)
    const nearestAhead = (teamId, ax, y, behindAx) => {
      let best = null, bd = Infinity;
      for (const pl of onPitch(teamId)){
        if ((carrier && pl.id===carrier.id) || roleOf(pl)==='GK') continue;
        const s = standing(pl, ax, y); if (s.x < behindAx) continue;
        const d = Math.hypot(s.x-ax, s.y-y); if (d<bd){ bd = d; best = pl; }
      }
      return best;
    };
    const receiverFor = (team, wantAx, wantY, mustBe, forward) => {
      const pl = mustBe || (forward && nearestAhead(team, wantAx, wantY, bAx - 0.06)) || nearest(team, wantAx, wantY, wantAx, wantY, carrier, wantAx<0.25);
      const s = standing(pl, wantAx, wantY);
      // a named receiver who stands well behind the depth wanted (a deep man who is going to score) is played in ahead
      // of himself, up to thirty metres (the planner starts his run nine seconds before the ball arrives), rather than
      // found at his feet fifty metres out
      const ax = (mustBe && wantAx - s.x > 0.08)? Math.min(wantAx, s.x + 0.3) : s.x;
      const y = (mustBe && Math.abs(wantY - s.y) > 0.1)? s.y + Math.max(-0.3, Math.min(0.3, wantY - s.y)) : s.y;   // and into the channel wanted, not out on his touchline
      return { pl, ax: clampAx(ax + r(-0.03,0.03)), y: clampY(y + r(-0.03,0.03)) };
    };
    // a high ball into the box for `target` to meet at height z (a header or a volley). The target may be a
    // defender (headed clear) or the keeper (claimed); the possession then passes to his side.
    const crossTo = (team, dir, target, second, dur, z, extra) => {
      const arrival = Math.ceil(second + dur);
      const who = carrier? carrier.name : teamName(p, team);
      const ex = Object.assign({}, extra||{}); const say = ex.text!==undefined? ex.text : who+' swings it into the box.'; delete ex.text;
      illus(EV.CROSS, arrival, Object.assign({ teamId: team, playerId: carrier? carrier.id : null, toPlayerId: target.pl.id, from: toAbs(dir, bAx, bY), to: toAbs(dir, target.ax, target.y, z), duration: dur, say }, ex));
      bAx = target.ax; bY = target.y; lastArrival = arrival;
      return arrival;
    };

    // who picks up a clearance for the side that made it: `team` is the side cleared against, `away` is where it lands in their frame
    const collectorFor = (team, away, clearer) => nearest(other(team), 1-away.ax, away.y, 1-away.ax, away.y, clearer||null, true);

    // the carrier runs with the ball towards a point (team frame), at a pace a player can keep up with; if a
    // deadline is given the carry stops wherever he has got to by then. Returns the second he has it there.
    const CARRY_MS = 6.5; const DIM = { L: 105, W: 68 };
    const carryTo = (ax, y, second, deadline) => {
      let dx = (ax - bAx)*DIM.L, dy = (y - bY)*DIM.W; let d = Math.hypot(dx, dy);
      if (deadline!==undefined){ const dmax = Math.max(0, deadline - second)*CARRY_MS; if (d > dmax){ const f = dmax/d; dx *= f; dy *= f; d = dmax; } }
      bAx = clampAx(bAx + dx/DIM.L); bY = clampY(bY + dy/DIM.W);
      return second + d/CARRY_MS;
    };

    // ---- stage C1: a run with the ball, and a man taken on, before a pass ----
    // The man who has the ball runs with it towards where he will play it (part of the way: the pass that follows is shorter,
    // so the spell gets no further up the pitch than it did), at a jog or a run, in the time he had standing on it before.
    // On some runs he takes on the man in front of him: he beats him (a cut past him, and on), or, with nothing on ahead and
    // the pass to come backwards or square, he is held up and turns back. These draw from a source of their own (seeded by
    // the match and the moment), so everything else in the script is drawn as it was. Returns the pass's duration, shortened
    // in proportion to the shorter pass.
    const C1ON = STYLE.c1!==false && STYLE.b2!==false;
    const c1rng = (tag, second) => MD.seededRandom(MD.hashString(p.matchId + ':c1' + tag + ':' + Math.round(second*10)));
    const qrng = (tag, second) => MD.seededRandom(MD.hashString(p.matchId + ':qb2' + tag + ':' + Math.round(second*10)));   // Stage Q, Q-b2: its own numbers
    // ---- Stage Q, Q-b2, Q2 (John, 11 and 13 December 2026): corners from a believable last contact ----
    // "Please ensure corners result from a believable save, block, deflection or clearance, with the relevant player visibly making
    // the final contact. The ball should cross the goal line where the contact actually sends it, rather than automatically
    // travelling towards the corner flag." Where a ball put behind crosses the goal line: wide of the post on the side it is sent,
    // by a metre and a half to seven beyond where the contact was made (never at the flag, some thirty metres away, to which it
    // used to run by itself; and never from a clearance that had first travelled thirty or forty metres upfield). Team frame in,
    // the crossing point's y out, and how long the ball takes to get there.
    const behindFrom = (dir, fromPt, side, rq) => { const fAx = dir===1? fromPt.x : 1 - fromPt.x, sgn = side < 0.5? -1 : 1;
      const out = Math.max(0, sgn*(fromPt.y - 0.5)*PY - 3.66), w = Math.max(1.2, Math.min(18, out + 1.5 + 5.5*rq())), y = 0.5 + sgn*(POST_Y + w/PY);
      const dist = Math.hypot((1 - fAx)*PX, (y - fromPt.y)*PY); return { y, d: Math.round(Math.max(0.35, Math.min(1.0, dist/11))*10)/10 }; };
    // ---- stage C2b: throw-ins ----
    // The ball goes out over the touchline from `team`'s pass or clearance at a point on the line (in the frame of `team`); the side
    // `taker` takes the throw: its nearest man (never the keeper) fetches the ball where it has run to, carries it to where it went out
    // and throws it, short to a team-mate (a routine throw, quick) or, long, into the box. Returns the second of the throw's release,
    // with the ball, the carrier and the possession set for the throw (poss is `taker`; bAx, bY in its frame, at the line).
    const C2ON = C1ON && STYLE.c2!==false;
    let longThrows = 0;                   // stage C2b: long throws so far this match (at most STYLE.LONG_MAX)
    const c2rng = (tag, second) => MD.seededRandom(MD.hashString(p.matchId + ':c2' + tag + ':' + Math.round(second*10)));
    const goOut = (team, dir, kind, byPl, fromAx, fromY, lineAx, side, second, dur) => {
      const lineY = side < 0? 0 : 1, outAt = toAbs(dir, lineAx, lineY);
      const ev = illus(kind, Math.round((second + dur)*10)/10, { teamId: team, playerId: byPl? byPl.id : null, toPlayerId: null, from: toAbs(dir, fromAx, fromY), to: outAt, duration: dur, technique: 'kick', out: 'touch', text: null });
      return { outT: ev.matchSecond, outAt };
    };
    const takeThrow = (taker, outAt, outT, long, rc) => {
      const dT = attackDir(p, taker, outT), ax = dT===1? outAt.x : 1 - outAt.x, y = outAt.y;
      const lineY = y < 0.5? 0.02 : 0.98;
      // the thrower: the man of the side nearest the ball, by where an event last put him (in the last ten seconds) or else by his
      // place in the shape; he gets to it at a run (5.5 m/s, and a second to turn and set off)
      const absAt = toAbs(dT, ax, lineY);
      let thrower = null, bd = Infinity; for (const pl of onPitch(taker)){ if (roleOf(pl)==='GK' || sentOff.has(pl.id)) continue; const li = lastAt[pl.id];
        const d = (li && outT - li.t < 10)? Math.hypot((li.x - absAt.x)*PX, (li.y - absAt.y)*PY) : (() => { const st = standing(pl, ax, lineY); return Math.hypot((st.x - ax)*PX, (st.y - lineY)*PY); })(); if (d < bd){ bd = d; thrower = pl; } }
      const fetch = Math.max(1.4, 1.0 + bd/5.5);
      const collect = Math.round((outT + 0.9 + fetch)*10)/10, ready = Math.round((collect + 1.0)*10)/10;
      let release = Math.round((ready + (long? 6.0 + rc() : 1.0 + 0.6*rc()))*10)/10;   // a long throw: he steps back, the box fills, the run-up
      if (long && DBON) release = Math.max(release, Math.round((outT + 13.5)*10)/10);   // (a cure under D-b's switch: a long throw waits till the centre-backs coming up from deep can be in the box: some 75 m at a run)
      poss = taker; bAx = clampAx(ax); bY = y < 0.5? 0 : 1; carrier = thrower; restartHeld = null;
      const ev = illus(EV.THROW_IN, ready, { teamId: taker, playerId: thrower? thrower.id : null, at: { x: outAt.x, y: y < 0.5? 0 : 1 }, ballAt: { x: outAt.x, y: y < 0.5? -0.009 : 1.009 }, collect, release, long: !!long, text: long? (thrower? thrower.name : teamName(p, taker)) + ' to take a long throw.' : 'Throw-in to ' + teamName(p, taker) + '.' });   // (said only where a highlight shows it: the line under the throw names the side throwing, not the side that put it out)
      return { release, ev, dir: dT };
    };
    // a routine throw: short, to the nearest team-mate who can come to it, along the line or infield
    const throwShort = (taker, dir, release, rc) => {
      const wantAx = clampAx(bAx + (rc() < 0.5? 1 : -1)*(0.04 + 0.05*rc())), wantY = bY < 0.5? 0.1 + 0.08*rc() : 0.9 - 0.08*rc();
      // the nearest team-mate to where it is wanted comes short for it: it is thrown to a point six to twelve metres from the line
      let pl = null, bd = Infinity; for (const q of onPitch(taker)){ if ((carrier && q.id===carrier.id) || roleOf(q)==='GK') continue; const st = standing(q, bAx, bY); const d = Math.hypot((st.x - wantAx)*PX, (st.y - wantY)*PY); if (d < bd){ bd = d; pl = q; } }
      const st = standing(pl, bAx, bY), vx = (st.x - bAx)*PX, vy = (st.y - bY)*PY, vl = Math.hypot(vx, vy) || 1, L = Math.max(6, Math.min(12, vl));
      const tgt = { pl, ax: clampAx(bAx + vx/vl*L/PX), y: clampY(bY + vy/vl*L/PY) };
      const dur = 0.9 + 0.3*rc();
      const ev = illus(EV.PASS, Math.round((release + dur)*10)/10, { teamId: taker, playerId: carrier? carrier.id : null, toPlayerId: tgt.pl.id, from: toAbs(dir, bAx, bY, 2.1/3), to: toAbs(dir, tgt.ax, tgt.y), duration: dur, technique: 'throw', say: null });
      bAx = tgt.ax; bY = tgt.y; carrier = tgt.pl; lastArrival = ev.matchSecond; arrivedAt = { ax: tgt.ax, y: tgt.y };
      return ev.matchSecond;
    };
    // a long throw that the defence deals with: headed clear by a defender (collected by his side), or claimed by the keeper
    const throwLongCleared = (taker, dir, release, until, rc) => {
      const tAx = 0.88 + 0.06*rc(), tY = clampY(0.5 + (bY < 0.5? -1 : 1)*(0.02 + 0.1*rc())), dur = 1.6 + 0.3*rc();
      const gk = gkOf(other(taker)), claim = rc() < 0.2;
      const def = claim? gk : defenderNear(other(taker), tAx, tY, gk), hz = claim? HEAD_Z : (2.0 + 0.45*rc())/3;
      const arr = Math.round((release + dur)*10)/10;
      illus(EV.CROSS, arr, { teamId: taker, playerId: carrier? carrier.id : null, toPlayerId: def? def.id : null, toTeamId: other(taker), from: toAbs(dir, bAx, bY, 2.1/3), to: toAbs(dir, claim? Math.max(tAx, 0.94) : tAx, tY, hz), duration: dur, technique: 'throw', catch: claim, say: (carrier? carrier.name : teamName(p, taker)) + ' hurls it into the box...' });
      if (claim || arr + 2.6 > until){ poss = other(taker); bAx = 1 - (claim? Math.max(tAx, 0.94) : tAx); bY = tY; carrier = def; restartHeld = null; return { t: arr + (claim? 2.5 : 1), outcome: claim? 'claimed' : 'headed' }; }
      const away = { ax: clampAx(tAx - 0.15 - 0.09*rc()), y: clampY(tY + (rc() - 0.5)*0.36) };   // a header's reach, as for a cross
      const col = collectorFor(taker, away, def);
      illus(EV.CLEARANCE, arr + 0.1 + 1.2, { teamId: other(taker), playerId: def? def.id : null, toPlayerId: col? col.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, away.ax, away.y), duration: 1.2, technique: 'header', say: (def? def.name : 'A defender') + ' heads it away.' });
      bAx = tAx; bY = tY; turnoverTo(away.ax, away.y, col); return { t: arr + 1.3 + CONTROL_BEAT, outcome: 'headed' };
    };
    const carryOn = (team, dir, tgt, second, dur, L) => {
      if (!C1ON || !carrier || roleOf(carrier)==='GK' || sentOff.has(carrier.id) || lastArrival < second - 12) return dur;
      { const le = events[events.length - 1]; if (!le || le.type!==EV.PASS || le.toPlayerId!==carrier.id || le.matchSecond!==lastArrival) return dur; }   // only a ball he has just been passed, and nothing since
      const avail = second - lastArrival - 0.9; if (avail < 1.2) return dur;   // (he has the ball under control about half a second after it reaches him)
      const rc = c1rng('c', second); const ps = L? L.own.p+1 : 1, role = roleOf(carrier);
      if (rc() >= STYLE.CARRY[ps]*(STYLE.CARRY_ROLE[role]||1)) return dur;
      const tx = (tgt.ax - bAx)*DIM.L, ty = (tgt.y - bY)*DIM.W, dist = Math.hypot(tx, ty);
      const back = tgt.ax < bAx + 0.01;                                  // the pass to come is backwards or square
      let ux = back? 1 : tx/(dist||1), uy = back? (rc() - 0.5)*0.6 : ty/(dist||1); { const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; }
      const v = STYLE.CARRY_V[0] + (STYLE.CARRY_V[1] - STYLE.CARRY_V[0])*Math.pow(rc(), role==='FWD'? 0.7 : 1.1);
      const done = arrivedAt? Math.hypot((bAx - arrivedAt.ax)*DIM.L, (bY - arrivedAt.y)*DIM.W) : 0;   // the few metres he has already moved it since it reached him
      let d = Math.min(v*avail - done, (v - 1.0)*(avail - 0.7) - done, STYLE.CARRY_MAX, back? 9 : dist*(0.35 + 0.35*rc()));   // (time to get going and to settle before he plays it: a short spell on the ball is a short run)
      // stay on the pitch and short of the far area (a run into the box is a chance's business)
      const room = ux > 0? (0.84 - bAx)*DIM.L/ux : Infinity; d = Math.min(d, Math.max(0, room));
      if (ps===2 && !back && ux > 0) d = Math.min(d, Math.max(0, (0.87 - tgt.ax)*DIM.L/ux));   // a Direct side plays its long ball early: he runs with it only as far as leaves the pass its length
      if (d < 4) return dur;
      const A = { ax: bAx, y: bY }, t0 = lastArrival + 0.8, tEnd = Math.min(second - 0.15, t0 + d/v);   // (from when he has it under control)
      const takeOn = rc() < STYLE.TAKEON[ps]*(STYLE.TAKEON_ROLE[role]||1) && d >= 6;
      if (takeOn){
        const f = back? 0.85 : 0.38 + 0.17*rc();                         // where he meets his man, along the run (one who beats him meets him early enough to break away after)
        const M = { ax: clampAx(A.ax + ux*d*f/DIM.L), y: clampY(A.y + uy*d*f/DIM.W) }, tm = Math.round((t0 + (tEnd - t0)*f)*10)/10;
        const opp = defenderNearAt(other(team), M.ax, M.y, toAbs(dir, M.ax, M.y), Math.round(tm));
        if (opp && !sentOff.has(opp.id)){
          const side = rc() < 0.5? 1 : -1;
          illus(EV.TAKE_ON, tm, { teamId: team, playerId: carrier.id, defenderId: opp.id, at: toAbs(dir, M.ax, M.y), from: toAbs(dir, A.ax, A.y), jockeyFrom: Math.max(lastArrival - 1.0, tm - 3.0), /* (he starts across to meet him as the ball goes to him) */ outcome: back? 'held' : 'beat', side,
            text: rc() < 0.35? (back? carrier.name + ' is held up.' : carrier.name + ' goes past his man.') : null });   // (the man he meets is the scene's: see behaviour.js)
          if (back){ bAx = clampAx(M.ax - 1.6/DIM.L); bY = M.y; }          // he turns back with it
          else { const rot = side*(0.45 + 0.25*rc()), cx = ux*Math.cos(rot) - uy*Math.sin(rot), cy = ux*Math.sin(rot) + uy*Math.cos(rot);   // he cuts past him and goes on
            // past him, he breaks away into the space: in the time he has before he settles for his pass (0.7 s), at about 5.8 m/s
            // with the ball (at most twice the ground he had left, 16 m in all), and short of the far area
            let rest = Math.max(d*(1 - f), Math.min(5.8*Math.max(0, second - 0.7 - tm), d*(1 - f)*2.2, 16)); if (cx > 0) rest = Math.min(rest, Math.max(d*(1 - f), (0.84 - M.ax)*DIM.L/cx));
            bAx = clampAx(M.ax + cx*rest/DIM.L); bY = clampY(M.y + cy*rest/DIM.W); }
          return reshape(team, tgt, dur, dist, A, ps, back);
        }
      }
      bAx = clampAx(A.ax + ux*d/DIM.L); bY = clampY(A.y + uy*d/DIM.W);
      return reshape(team, tgt, dur, dist, A, ps, back);
    };
    // after a run: a Direct side's pass still goes long (the ball is played on into the space beyond the man, by a little more than the
    // ground the run made), the others' is shorter; a pass already quick is not made quicker, a slow one by the shorter way
    const reshape = (team, tgt, dur, dist, A, ps, back) => {
      if (ps===2 && !back){ const gain = Math.max(0, bAx - A.ax)*1.8; tgt.ax = clampAx(Math.max(tgt.ax, Math.min(0.87, tgt.ax + gain))); }
      const nd = Math.hypot((tgt.ax - bAx)*DIM.L, (tgt.y - bY)*DIM.W);
      return Math.max(Math.min(dur, 1.6), Math.min(dur, dur*nd/Math.max(1, dist)));
    };

    // ---- shots ----
    // A shot from the ball's current point by `carrier`, struck with `technique` from height z0, with the given
    // outcome. Everything after the shot (rebounds, corners, goal kicks, the keeper's distribution) is written here
    // too. Returns the second at which open play resumes. The possession state is left consistent.
    function shoot(team, dir, second, technique, z0, outcome, until, opts){
      opts = opts||{};
      // stage B2: the man on the ball has no recorded shot left (or none on target, for a chance that brings a save), but a
      // team-mate close by has one of this kind: the ball is played to him and he shoots first time, so the chance is still
      // there and still the record's. Where it goes follows the side's instructions (John, 5 December 2026: the shooting style
      // must still show): a side that shoots on sight lays it back or square to a man at range, outside the area; a side that
      // works it in slips it to a man in the area; any other side lays it square, at much the same range. The man must be able
      // to get to the place it is played to (from where an event last put him, at a jog of some four metres a second).
      if (SH && !opts.fk && !opts.followUp && !opts.laid && !opts.clear && carrier && (technique==='kick' || technique==='first-time') && (!canShoot(carrier) || (ON_TARGET[outcome] && !canShoot(carrier, outcome))) && second + 1.8 <= until){
        const roll = (MD.hashString(p.matchId + ':lay:' + Math.round(second*10)) >>> 0) % 100;   // (some of the time, the same every time the match is built)
        const sight = chanceSight && roll < STYLE.LAY_LEAN[1]*100, work = chanceWork && roll < STYLE.LAY_LEAN[0]*100;
        const out = bAx < STYLE.AREA, far = sight && out? 22 : 16; let best = null;
        for (const mate of onPitch(team)){
          if (mate.id===carrier.id || roleOf(mate)==='GK' || sentOff.has(mate.id) || !canShoot(mate, outcome)) continue;
          const st = standing(mate, bAx, bY); let mAx, mY = clampY(st.y);
          if (sight && out) mAx = clampAx(Math.max(bAx - 0.08, Math.min(STYLE.AREA - 0.012, st.x)));
          else if (work){ mAx = clampAx(Math.min(0.93, Math.max(STYLE.AREA + 0.015, st.x))); mY = clampY(0.5 + Math.max(-0.2, Math.min(0.2, st.y - 0.5))); }
          else mAx = clampAx(bAx + Math.max(-0.015, Math.min(0.03, st.x - bAx)));
          const d = Math.hypot((mAx - bAx)*PX, (mY - bY)*PY);
          const li = lastAt[mate.id], was = (li && second - li.t <= 6)? toAbs(dir, mAx, mY) : null, moved = was? Math.hypot((li.x - was.x)*PX, (li.y - was.y)*PY) : 0;
          if (d < 4 || d > far || (was && moved > 4.2*Math.max(0.5, second - li.t) + 2)) continue;
          if (!best || d < best.d) best = { mate, mAx, mY, d };
        }
        if (best){ const dur = Math.max(0.6, Math.min(1.3, best.d/16)); passFrom(team, dir, { pl: best.mate, ax: best.mAx, y: best.mY }, Math.round(second*10)/10, dur, {}, true); return shoot(team, dir, lastArrival + 0.1, 'first-time', 0, outcome, until, Object.assign({}, opts, { laid: true })); } }
      // (Stage Q, Q-b2: a man who is clear, on a break or past his defender: no defender is there to block it or to clear it off the line)
      if (opts.clear){ if (outcome==='blocked') outcome = 'wide'; else if (outcome==='line') outcome = 'parry'; }
      if (opts.noLine && outcome==='line') outcome = 'parry';   // (a free kick delivered from deep: the defence has come out with the kick, and nobody is back on the line)
      const at = toAbs(dir, bAx, bY, z0 || undefined);
      const who = carrier? carrier.name : 'A shot';
      const shooter = carrier;
      const gk = gkOf(other(team));
      const FK = opts.fk || null;                                      // stage B2: a direct free kick from the record: where it goes and what becomes of it are the record's
      const dur = FK? FK.dur : opts.close? 0.7 : (bAx > 0.82? 0.8 : 1.0);
      const how = FK? (FK.pen? ' takes the penalty' : ' takes the free kick') : technique==='header'? ' heads it' : technique==='volley'? ' volleys' : technique==='first-time'? ' hits it first time' : ' shoots';
      const strike = who + how + (technique==='header'? '...' : '!');
      const launch = Math.round(second*10)/10; const sec = Math.round((launch + dur)*10)/10;   // struck at `second`, resolves dur later
      if (sec > until){
        // no time to resolve a shot before the whistle (or the scripted build-up): the chance is snuffed out instead
        const def = defenderNear(other(team), Math.min(0.97, bAx + 0.03), bY, gk);
        const s = QB2? Math.max(Math.min(until, Math.round(second*2)/2), Math.min(until, lastArrival)) : Math.min(until, Math.round(second*2)/2);   // (Stage Q, Q-b2: never before the ball has reached him: a ball played to the tenth of a second lands a little after the half second this is rounded to)
        illus(EV.TACKLE, s, { teamId: other(team), playerId: def? def.id : null, at, slide: false, text: def? def.name+' gets a foot in.' : null });
        turnoverTo(bAx, bY, def); return s + 2;
      }
      // stage B2: a shot drawn is one of its taker's recorded shots. A man with none left does not shoot (the chance is
      // snuffed out, as when there is no time); one with only the other kind left has that kind of shot instead.
      if (!FK && SH){
        if (!canShoot(shooter)){ const def = defenderNear(other(team), Math.min(0.97, bAx + 0.03), bY, gk); const s = QB2? Math.max(Math.min(until, Math.round(second*2)/2), Math.min(until, lastArrival)) : Math.min(until, Math.round(second*2)/2);
          illus(EV.TACKLE, s, { teamId: other(team), playerId: def? def.id : null, at, slide: false, text: def? def.name+' gets a foot in.' : null }); turnoverTo(bAx, bY, def); return s + 2; }
        if (!canShoot(shooter, outcome)){ const tbl = outcomeTable(OUTCOMES[technique]? technique : 'kick'), alt = {}; for (const k in tbl) if (!!ON_TARGET[k]!==!!ON_TARGET[outcome] && tbl[k] > 0) alt[k] = tbl[k]; outcome = Object.keys(alt).length? pickWeighted(rnd, alt) : (ON_TARGET[outcome]? 'wide' : 'catch'); }
        if (opts.clear){ if (outcome==='blocked') outcome = 'wide'; else if (outcome==='line') outcome = 'parry'; }   // (Stage Q, Q-b2: still nobody there to block it, whichever kind of shot the record left him)
        if (opts.noLine && outcome==='line') outcome = 'parry';
        spend(shooter, outcome);
      }
      shotsSoFar++;
      const afterKeeperHolds = s => {
        // the keeper gathers and rolls it out to a defender: a real pass, not a hand-over
        turnover(0.92, 0.5);
        if (carrier && carrier.id!==gk.id && s + 8 <= until){ const tgt = { pl: carrier, ax: clampAx(standing(carrier, 0.1, bY).x), y: clampY(standing(carrier, 0.1, bY).y) }; carrier = gk; bAx = 0.03; bY = 0.5 + r(-0.05,0.05); s += 2.5; passFrom(poss, attackDir(p, poss, s), tgt, s, 1.6); s = lastArrival + CONTROL_BEAT; }
        return s;
      };
      // The ball is dead behind the goal, so a goal kick follows, always: the keeper fetches it and places it (about
      // three seconds after it went out), then rolls it out to a defender when there is time for that before `until`.
      // When there is not, he holds the placed ball and whatever comes next (a scripted build-up, a card) starts from
      // the restart, never from a defender collecting a dead ball in open play. When the whistle comes before he can
      // even place it, the half ends with the ball dead. `s` is the second the ball went out of play.
      const goalKick = s => {
        turnover(0.94, 0.5);
        const g = Math.round(s + 3);
        if (g >= hardStop - 0.5) return hardStop;                       // the whistle: the ball lies dead
        carrier = gkOf(poss); bAx = 0.06; bY = 0.5;
        illus(EV.GOAL_KICK, g, { teamId: poss, playerId: carrier.id, at: toAbs(attackDir(p, poss, g), 0.06, 0.5), text: null });
        restartHeld = { at: g }; endChance();                           // the chance is over at the restart: the keeper's pass is ordinary play
        if (g + 4.5 <= until){
          // a short goal kick to a defender who has dropped to the edge of the box
          const tgt = receiverFor(poss, 0.2, clampY(0.5 + r(-0.28, 0.28)), null);
          passFrom(poss, attackDir(p, poss, g), tgt, g + 1.0, 1.6);
          return lastArrival + CONTROL_BEAT;
        }
        return g;
      };
      // the ball at fromPt (from time fromT, the shot's resolution unless given) runs behind for a corner at `s` or soon after
      const corner = (s, side, fromPt, fromT, by) => {
        const cy = cornerY(side);                                       // the flag on the side of the line the ball crossed
        if (QB2){   // (Stage Q, Q-b2, Q2: it crosses the goal line where the contact sends it; `by` is the man whose contact it was)
          const f0 = fromT!==undefined? fromT : sec, o = behindFrom(dir, fromPt, side, qrng('cn', f0)), arr = Math.round((f0 + 0.3 + o.d)*10)/10;
          const cornerAt = Math.max(Math.round(s), Math.ceil(arr + 3.5));
          if (cornerAt + 1 > until || !cornerCanBeTaken(cornerAt + 1)){ turnoverTo(0.985, fromPt.y, gk); return s; }
          illus(EV.DEFLECTION, arr, { teamId: other(team), playerId: null, byId: by || null, from: fromPt, to: toAbs(dir, 1, o.y), duration: o.d, out: 'goal', text: null });
          bAx = CORNER_AX; bY = cy; carrier = cornerTaker(team, cy, toAbs(dir, CORNER_AX, cy), arr, cornerAt, shooter).pl;
          illus(EV.CORNER, cornerAt, { teamId: team, playerId: carrier? carrier.id : null, at: toAbs(dir, CORNER_AX, cy), behind: true, text: 'Corner to '+teamName(p, team)+'.' });
          cornerPending = true; cornerChance = chanceId; return cornerAt + 1; }
        const d = 1.2; const arr = Math.round(((fromT!==undefined? fromT : sec) + 0.3 + d)*10)/10;
        const cornerAt = Math.max(Math.round(s), Math.ceil(arr + 3.5));   // time for the taker to get out to the flag
        if (cornerAt + 1 > until || !cornerCanBeTaken(cornerAt + 1)){ turnoverTo(0.985, fromPt.y, gk); return s; }   // no time (in this spell, or before the whistle): the keeper has it where it was saved (the ball never jumps)
        // the ball runs behind quickly and lies by the flag until the corner is taken
        illus(EV.DEFLECTION, arr, { teamId: other(team), playerId: null, from: fromPt, to: toAbs(dir, CORNER_AX, cy), duration: d, text: null });
        bAx = CORNER_AX; bY = cy; carrier = cornerTaker(team, cy, toAbs(dir, CORNER_AX, cy), arr, cornerAt, shooter).pl;   // not the shooter; a man who can be at the flag when it is given
        illus(EV.CORNER, cornerAt, { teamId: team, playerId: carrier? carrier.id : null, at: toAbs(dir, CORNER_AX, cy), text: 'Corner to '+teamName(p, team)+'.' });
        cornerPending = true; cornerChance = chanceId;
        return cornerAt + 1;   // the corner itself is taken by the next spell
      };
      // the ball drops back into the box after a parry or off the woodwork: a scramble
      const rebound = (s, fromPt, fromZ, offWoodwork, loose) => {
        // (Stage Q, Q-b2, passage 3: `loose`: off a defender's block, it drops a few metres from where he blocked it)
        const lq = loose? qrng('lb', s) : null;
        const cq = (!loose && opts.clear)? qrng('cr', s) : null;   // (a man who was clear follows up his own shot: it drops in his path, a few metres on from where he struck it)
        const rAx = loose? clampAx(Math.min(0.955, loose.ax + (lq() - 0.6)*0.06)) : cq? clampAx(Math.max(0.86, Math.min(0.94, bAx + 0.03 + 0.04*cq()))) : r(0.86, 0.93), rY = loose? clampY(loose.y + (lq() < 0.5? -1 : 1)*(0.035 + 0.06*lq())) : cq? clampY(bY + (0.5 - bY)*0.4 + (cq() - 0.5)*0.08) : clampY(0.5 + r(-0.18, 0.18));
        // after a free kick a defender hacks it clear: nobody follows up (the record has no such shot), and it is not put behind for a
        // corner (everyone has been standing round the penalty area, and the ball would lie by an empty flag for seconds)
        const roll = FK? 0.4 : rnd();
        // (the B2 closeout: a corner that could not be taken before the whistle is no corner; the ball drops back into the box
        // instead, rather than the parried ball staying in the keeper's hands with nothing shown)
        const cornerFits = () => { const arr = Math.round((sec + 1.2)*10)/10, at = Math.max(Math.round(s + 2), Math.ceil(arr + 3.5)); return at + 1 <= until && cornerCanBeTaken(at + 1); };
        if (!loose && roll < 0.22 && Math.round(s) + 7 <= until && (offWoodwork || !B2ON || cornerFits())){
          if (!offWoodwork) return corner(s + 2, fromPt.y, fromPt, sec - 0.3, gk.id);   // the keeper parried it behind (the ball leaves his hand as he touches it)
          // off the woodwork the ball can only go behind for a corner if someone touches it: the keeper, scrambling, turns it round the post
          const hand = toAbs(dir, 0.985, 0.5 + (fromPt.y < 0.5? -0.03 : 0.03), r(0.1, 0.4));
          const touch = Math.round((s + 1.7)*10)/10;                     // he was down for the shot: up, and across to it
          illus(EV.DEFLECTION, touch, { teamId: other(team), playerId: null, keeperId: gk.id, from: fromPt, to: hand, duration: Math.round((touch - sec)*10)/10, rebound: true, text: gk.name+' gets a hand to the rebound and turns it behind!' });   // off the woodwork (nobody's kick) to the keeper's hand
          return corner(s + 2.8, hand.y, hand, touch, gk.id);
        }
        if (Math.round(s*2)/2 + 1 > until){ turnoverTo(0.985, fromPt.y, gk); return s; }   // the whistle beats the scramble: the keeper has it where it was
        // (Stage Q, Q-b2: after a shot by a man who was clear, nobody else is up with him and no defender is back: he follows up himself, or the keeper gathers it)
        if (opts.clear && (Math.round(s*2)/2 + 1 + 6 > until || shotsSoFar >= shotsTarget + 1 || (SH && !canShoot(shooter)))){ turnoverTo(0.985, fromPt.y, gk); return s + 2; }
        // the ball comes off the hand or the woodwork at the moment of contact and drops back into the box
        illus(EV.DEFLECTION, Math.round(s*2)/2 + 1, Object.assign({ teamId: other(team), playerId: null, from: fromPt, to: toAbs(dir, rAx, rY), duration: Math.round((Math.round(s*2)/2 + 1 - sec)*10)/10, rebound: true, text: null }, loose? { byId: loose.by? loose.by.id : null, psg: 'second', text: 'It drops loose in the box...' } : {}));
        s = Math.round(s*2)/2 + 1;
        bAx = rAx; bY = rY;
        if (!opts.clear && (roll < (loose? 0.45 : 0.55) || s + 6 > until || shotsSoFar >= shotsTarget + 1)){
          // a defender gets there first and hacks it clear
          const def = QB2? defenderFree(other(team), rAx, rY, toAbs(dir, rAx, rY), s + (FK? 3.4 : 2.2) - 1.2, loose? loose.by : gk) : defenderNear(other(team), rAx, rY, gk);   // (Stage Q, Q-b2: one who is free to; off a block, not the man who blocked it)
          const away = { ax: clampAx(rAx - r(0.25, 0.4)), y: clampY(rY + r(-0.3, 0.3)) };
          const reach = FK? 3.4 : 2.2;                                   // after a free kick the defenders are coming from the wall and the edge of the area
          if (s + reach > until){ turnoverTo(rAx, rY, def); return s; }   // no time to clear it: the defender has it where it dropped
          const col = collectorFor(team, away, def);
          illus(EV.CLEARANCE, s + reach, { teamId: other(team), playerId: def? def.id : null, toPlayerId: col? col.id : null, from: toAbs(dir, rAx, rY), to: toAbs(dir, away.ax, away.y), duration: 1.2, technique: 'kick', say: def? def.name+' hacks it clear.' : 'Cleared.' });
          turnoverTo(away.ax, away.y, col); return s + reach + CONTROL_BEAT;
        }
        // an attacker follows up, first time
        // (Stage Q, Q-b2: off a block, not the man whose shot it was, who may be on the ground; for a man who was clear, he himself: nobody else is up with him)
        const att = opts.clear? shooter : nearest(team, rAx, rY, rAx, rY, (loose || (QB2 && (technique==='header' || technique==='volley')))? shooter : null, false);   // (nor the man who has just headed or volleyed it: he is in the air or on the ground)
        if (SH && !canShoot(att)){ const def = defenderNear(other(team), rAx, rY, gk); turnoverTo(rAx, rY, def); return s + 1.5; }   // stage B2: the man it falls to has no recorded shot left: a defender gets there first
        carrier = att || shooter;
        const second2 = pickWeighted(rnd, { catch: 30, wide: 25, over: 15, blocked: 22, line: 8 });
        return shoot(team, dir, s + 1.4, 'first-time', 0, second2, until, { close: true, followUp: true });
      };
      const base = { teamId: team, playerId: shooter? shooter.id : null, from: at, technique, chanceId };
      if (FK){ base.setPiece = FK.pen? 'pen' : 'fk'; base.fk = FK.detail; if (FK.shown===false) base.shown = false; }   // (stage B3: a penalty carries its detail in the same place)
      if (outcome==='wall'){
        // stage B2: into the wall. It strikes a man in it, drops in front of them and is cleared
        // it strikes one of the two or three men in the middle of the wall, a hand's width in front of where he stands
        const sp = FK.spots[Math.max(0, Math.min(FK.spots.length - 1, Math.floor(FK.spots.length/2) + (rnd() < 0.5? 0 : -1)))] || { id: null, ax: FK.wallAt.ax, y: FK.wallAt.y };   // (a side with too few men left for a wall: the ball strikes where it would have stood)
        const wallMan = byId[sp.id] || defenderNear(other(team), bAx + 0.08, bY, gk);
        const toBall = Math.hypot((bAx - sp.ax)*PX, (bY - sp.y)*PY) || 1;
        const hit = toAbs(dir, sp.ax + 0.1*(bAx - sp.ax)/toBall, sp.y + 0.1*(bY - sp.y)/toBall, r(0.3, 0.42));
        illus(EV.SHOT_BLOCKED, sec, Object.assign({}, base, { blockerId: wallMan? wallMan.id : null, to: hit, duration: dur, wall: true, say: strike, text: 'Into the wall.' }));
        // it drops at his feet, and he clears it from there once he has gathered himself
        const away = { ax: clampAx(FK.wallAt.ax - r(0.2, 0.34)), y: clampY(FK.wallAt.y + r(-0.25, 0.25)) }, clearAt = sec + 2.4;
        if (clearAt + 1 > until){ turnoverTo(FK.wallAt.ax, FK.wallAt.y, wallMan); return sec + 1; }
        const col = collectorFor(team, away, wallMan);
        illus(EV.CLEARANCE, clearAt, { teamId: other(team), playerId: wallMan? wallMan.id : null, toPlayerId: col? col.id : null, from: { x: hit.x, y: hit.y }, to: toAbs(dir, away.ax, away.y), duration: 1.2, technique: 'kick', say: wallMan? wallMan.name+' clears.' : 'Cleared.' });
        turnoverTo(away.ax, away.y, col); return clearAt + CONTROL_BEAT;
      }
      if (outcome==='catch' || outcome==='parry'){
        if (outcome==='parry' && Math.round((sec + 0.5)*2)/2 + 1 > until) outcome = 'catch';   // no time for the scramble after a parry: he holds it
        if (opts.clear && outcome==='parry' && ((SH && !canShoot(shooter)) || shotsSoFar >= shotsTarget + 1 || sec + 9.5 > until)) outcome = 'catch';   // (Stage Q, Q-b2: a man who was clear has nobody up with him to follow up, and no shot of his own left: the keeper holds it)
        const saveY = FK? FK.y : 0.5 + r(-0.045, 0.045), saveZ = FK? FK.z : outcome==='catch'? r(0.45, 0.6) : r(0.25, 0.55);   // inside the posts; a catch is taken at head height, arms up; a parry with the hand thrown out at waist height or above
        illus(EV.SHOT_SAVED, sec, Object.assign({}, base, { keeperId: gk.id, to: toAbs(dir, 0.985, saveY, saveZ), duration: dur, save: outcome, say: strike, text: outcome==='catch'? gk.name+' holds it.' : gk.name+' can only parry!' }));
        if (outcome==='catch') return afterKeeperHolds(sec + 4);
        return rebound(sec + 0.5, toAbs(dir, 0.985, saveY, saveZ), saveZ);
      }
      if (outcome==='wide' || outcome==='over'){
        const over = outcome==='over';
        // wide means wide of the post, by half a metre to six (a header or a volley less), either side; over means just over the bar
        const margin = (technique==='header' || technique==='volley')? r(0.5, 3.5)/68 : r(0.5, 6)/68;
        const to = FK? toAbs(dir, over? 0.999 : 0.995, FK.y, FK.z) : over? toAbs(dir, 0.999, 0.5 + r(-0.06, 0.06), 0.95) : toAbs(dir, 0.995, 0.5 + (rnd()<0.5? -1 : 1)*(POST_Y + margin), r(0, 0.3));
        // Stage Q, Q-b2, Q1: a shot wide of a post is one whose line stays wide of it. Struck from out wide towards the near post, its
        // line would carry it on behind the goal into the side netting, which from the stand reads as a goal: it goes wide of the
        // far post instead (or, with no room either side, wider), so that two metres behind the line it is still clear of the post
        if (QB2 && !FK && !over){ const behind = y1 => { const run = Math.max(0.5, (0.995 - bAx)*PX); return Math.abs((y1 - 0.5)*PY + (y1 - bY)*PY*(0.525 + 2.0)/run); };
          const need = 3.66 + 0.45; let y1 = to.y; if (behind(y1) < need){ const y2 = 1 - y1; if (behind(y2) > behind(y1)) y1 = y2; }
          for (let k = 0; k < 20 && behind(y1) < need; k++) y1 = 0.5 + (y1 - 0.5)*1.12;
          to.y = Math.max(0.02, Math.min(0.98, y1)); }
        illus(EV.SHOT_WIDE, sec, Object.assign({}, base, { to, duration: dur, miss: outcome, say: strike, text: over? 'Over the bar!' : 'Wide!' }));
        return goalKick(sec);
      }
      if (outcome==='post' || outcome==='bar'){
        const bar = outcome==='bar';
        const to = FK? toAbs(dir, 0.999, FK.y, FK.z) : bar? toAbs(dir, 0.999, 0.5 + r(-0.04, 0.04), BAR_Z) : toAbs(dir, 0.999, 0.5 + (rnd()<0.5? -1 : 1)*POST_Y, r(0.05, 0.6));
        illus(EV.SHOT_POST, sec, Object.assign({}, base, { keeperId: gk.id, to, duration: dur, woodwork: outcome, say: strike, text: bar? 'Off the crossbar!' : 'Off the post!' }));
        const alone = !!opts.clear && ((SH && !canShoot(shooter)) || shotsSoFar >= shotsTarget + 1 || sec + 9.5 > until);   // (Stage Q, Q-b2: a man who was clear, with no second shot in him: nobody is up to follow it in, so it goes behind)
        if (rnd() < 0.4 || alone){ if (sec + 1.2 <= until){ illus(EV.DEFLECTION, sec + 1.2, { teamId: other(team), playerId: null, from: to, to: toAbs(dir, 1, to.y < 0.5? r(0.22, 0.38) : r(0.62, 0.78)), duration: 1.0, text: null }); return goalKick(sec + 1.2); } return afterKeeperHolds(sec + 1); }   // and away behind for a goal kick (off the woodwork it is nobody's touch); no time for that and the keeper gathers it
        return rebound(sec + 0.2, to, to.z, true);
      }
      if (outcome==='line'){
        // beats the keeper, cleared off the line by a defender
        const onLine = toAbs(dir, 0.99, 0.5 + r(-0.03, 0.03), r(0.05, 0.4));
        const def = QB2? defenderFree(other(team), 0.99, 0.5, onLine, sec, gk) : defenderNear(other(team), 0.99, 0.5, gk);
        illus(EV.SHOT_BLOCKED, sec, Object.assign({}, base, { keeperId: gk.id, blockerId: def? def.id : null, to: onLine, duration: dur, line: true, beaten: true, say: strike, text: (def? def.name : 'A defender')+' clears it off the line!' }));
        const away = { ax: clampAx(0.99 - r(0.25, 0.45)), y: clampY(0.5 + r(-0.35, 0.35)) };
        // a high ball is headed away at once; a low one is hacked clear once it has dropped to his feet
        const headed = rnd() < 0.5 && onLine.z >= 0.45; const clearAt = headed? Math.round((sec + 0.2)*10)/10 : sec + 1.3;
        if (clearAt > until){ turnoverTo(0.99, onLine.y, def); return sec; }   // no time to clear it: the defender has it on the line
        const col = collectorFor(team, away, def);
        if (QB2){   // (Stage Q, Q-b2, Q2: a clearance off the line that goes behind is hooked or headed behind from the line, by the man who makes it; it used to be cleared thirty or forty metres upfield and then "run behind" from there)
          const behind = rnd() < 0.45 && sec + 10 <= until, o = behind? behindFrom(dir, onLine, onLine.y, qrng('ln', sec)) : null, cAt = behind? Math.max(Math.round(sec + 4), Math.ceil(clearAt + o.d + 3.5)) : 0;
          if (behind && cAt + 1 <= until && cornerCanBeTaken(cAt + 1)){ const cy = cornerY(onLine.y), outAt = Math.round((clearAt + o.d)*10)/10;
            illus(EV.CLEARANCE, outAt, { teamId: other(team), playerId: def? def.id : null, toPlayerId: null, from: headed? onLine : Object.assign({}, onLine, { z: 0 }), to: toAbs(dir, 1, o.y), duration: o.d, technique: headed? 'header' : 'kick', out: 'goal', say: (def? def.name : 'A defender') + ' can only turn it behind.' });
            bAx = CORNER_AX; bY = cy; carrier = cornerTaker(team, cy, toAbs(dir, CORNER_AX, cy), outAt, cAt, shooter).pl;
            illus(EV.CORNER, cAt, { teamId: team, playerId: carrier? carrier.id : null, at: toAbs(dir, CORNER_AX, cy), behind: true, text: 'Corner to '+teamName(p, team)+'.' });
            cornerPending = true; cornerChance = chanceId; return cAt + 1; }
          illus(EV.CLEARANCE, clearAt, { teamId: other(team), playerId: def? def.id : null, toPlayerId: col? col.id : null, from: headed? onLine : Object.assign({}, onLine, { z: 0 }), to: toAbs(dir, away.ax, away.y), duration: 0.8, technique: headed? 'header' : 'kick', text: null });
          turnoverTo(away.ax, away.y, col); return clearAt + CONTROL_BEAT; }
        illus(EV.CLEARANCE, clearAt, { teamId: other(team), playerId: def? def.id : null, toPlayerId: col? col.id : null, from: headed? onLine : Object.assign({}, onLine, { z: 0 }), to: toAbs(dir, away.ax, away.y), duration: 0.8, technique: headed? 'header' : 'kick', text: null });
        if (rnd() < 0.45 && sec + 10 <= until){ return corner(sec + 4, away.y < 0.5? 0.03 : 0.97, toAbs(dir, away.ax, away.y), clearAt); }   // the clearance runs behind
        turnoverTo(away.ax, away.y, col); return clearAt + CONTROL_BEAT;
      }
      // blocked: a defender throws himself in the way (sliding) or stands in it
      // (Stage D, D-a: a shot from within three and a half metres of the goal line was blocked closer than half a metre, which the
      // rules of test-highlights.js do not allow; it is found in Stage D's matches, so under Stage D's switch the block is at least 0.6 m out)
      const bx = stageDOn()? Math.max(Math.min(0.97, bAx + 0.05), Math.min(0.995, bAx + 0.6/PX)) : Math.min(0.97, bAx + 0.05);
      const blocker = QB2? defenderFree(other(team), bx, bY, toAbs(dir, bx, bY), sec, null) : defenderNear(other(team), bx, bY, null);
      const slide = rnd() < 0.55;
      illus(EV.SHOT_BLOCKED, sec, Object.assign({}, base, { blockerId: blocker? blocker.id : null, to: toAbs(dir, bx, bY, slide? 0.05 : 0.2), duration: 0.5, slide, say: strike, text: blocker? (slide? blocker.name+' slides in to block!' : 'Blocked by '+blocker.name+'.') : 'Blocked.' }));
      if (rnd() < 0.3 && sec + 10 <= until && !(QB2 && (1 - bx)*PX > 18)) return corner(sec + 3, bY < 0.5? 0.03 : 0.97, toAbs(dir, bx, bY, 0.2), undefined, blocker? blocker.id : null);
      // (Stage Q, Q-b2, passage 3: close in, a block sometimes drops loose in the box: struck again by whoever is first to it, or hacked clear)
      if (QP && !FK && !opts.followUp && blocker && (1 - bx)*PX <= 22 && sec + 5 <= until && qrng('sb', sec)() < QB2_STYLE.SECOND){ PSG.second++; return rebound(sec + 0.15, toAbs(dir, bx, bY, slide? 0.05 : 0.2), slide? 0.05 : 0.2, false, { ax: bx, y: bY, by: blocker, down: slide }); }   // deflected behind (Stage Q, Q-b2, Q2: only off a block within eighteen metres of the goal line: a shot from range blocked thirty or forty metres out used to "run behind" for a corner)
      turnoverTo(bx, bY, blocker); return sec + 3;
    }

    // outcome tables by how the shot is struck
    const OUTCOMES = {
      header:      { catch: 24, parry: 14, wide: 20, over: 22, post: 6, bar: 4, blocked: 4, line: 6 },
      volley:      { catch: 18, parry: 17, wide: 20, over: 20, post: 7, bar: 4, blocked: 9, line: 5 },
      'first-time':{ catch: 20, parry: 17, wide: 19, over: 14, post: 7, bar: 3, blocked: 15, line: 5 },
      kick:        { catch: 22, parry: 18, wide: 18, over: 10, post: 6, bar: 3, blocked: 18, line: 5 },
      long:        { catch: 25, parry: 15, wide: 22, over: 25, post: 4, bar: 4, blocked: 5, line: 0 },
    };

    // ---- a chance: approach, finish, outcome ----
    // Called with the ball in the final third (team frame bAx, bY) and a carrier. `kind` picks the approach.
    // Returns the second open play resumes.
    let chanceWork = false;   // set by the spell that calls: this side works the ball in (the tactics lean)
    let chanceHere = false;   // set by the spell that calls: a shot from range is struck from where the ball is (the tactics lean)
    let chanceSight = false;  // set by the spell that calls: this side shoots on sight (the tactics lean; stage B2 reads it for the record's shots)
    function chance(team, dir, second, until, kind){
      const gk = gkOf(other(team));
      const passTo = (target, s, dur, extra) => passFrom(team, dir, target, s, dur, extra);
      const receiver = (wantAx, wantY, mustBe) => receiverFor(team, wantAx, wantY, mustBe);
      // ---- Stage Q, Q-b2, passage 6: a corner with a shape ----
      // Three in four corners are one of: to the near post, where a man gets across his marker and flicks it on for another to
      // finish, or glances it at goal himself, or the defender there heads it away; deep, beyond the far post, headed back across
      // goal for a man in the middle, or at goal; or headed out by the defence only as far as the edge of the area, where it is
      // struck back first time. The rest are as they always were. Returns undefined for one of those.
      const cornerShape = s => {
        const rq = qrng('cv', s), x = rq(), C = QB2_STYLE.CORNER, which = x < C.near? 'near' : x < C.near + C.far? 'far' : x < C.near + C.far + C.second? 'second' : null;
        if (!which || s + 6 > until) return undefined;
        const side = bY < 0.5? -1 : 1, taker = carrier, tn = taker? taker.name : teamName(p, team);
        const hard = shotsSoFar >= shotsTarget + 1, over = shotsSoFar >= shotsTarget, roll = rq()*(hard? 0.3 : over? 0.6 : 1);
        const clearedBy = (def, tAx, tY, hz, arr) => {   // the defender's header away, collected by his side
          const away = { ax: clampAx(tAx - 0.15 - 0.09*rq()), y: clampY(tY + (rq() - 0.5)*0.36) };
          if (arr + 1.3 > until){ turnoverTo(tAx, tY, def); return arr; }
          const col = collectorFor(team, away, def);
          illus(EV.CLEARANCE, arr + 0.1 + 1.2, { teamId: other(team), playerId: def? def.id : null, toPlayerId: col? col.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, away.ax, away.y), duration: 1.2, technique: 'header', say: (def? def.name : 'A defender')+' heads it away.' });
          turnoverTo(away.ax, away.y, col); return arr + 1.3 + CONTROL_BEAT; };
        const mateFor = (ax, y, not) => { const m0 = nearest(team, ax, y, ax, y, not, false); const m = (SH && !canShoot(m0))? shooterNear(team, ax, y, not, undefined, m0) : m0; return (m && taker && m.id===taker.id)? m0 : m; };
        if (which==='second'){
          const tAx = 0.9 + 0.05*rq(), tY = clampY(0.5 + (rq() - 0.5)*0.24), def = defenderNear(other(team), tAx, tY, gk), hz = headZ();
          const eAx = 0.79 + 0.035*rq(), eY = clampY(0.5 + (rq() - 0.5)*0.28), att = mateFor(eAx, eY, taker);
          const arr = crossTo(team, dir, { pl: def, ax: tAx, y: tY }, s, 1.9, hz, { toTeamId: other(team), psg: 'corner-second', text: tn + ' swings the corner in...' });
          if (!def || !att || att.id===def.id || hard || roll < 0.25 || arr + 5 > until) return clearedBy(def, tAx, tY, hz, arr);
          const cd = 1.0 + 0.2*rq(), cArr = Math.round((arr + 0.1 + cd)*10)/10; PSG.cornerSecond++;
          illus(EV.CLEARANCE, cArr, { teamId: other(team), playerId: def.id, toPlayerId: att.id, toTeamId: team, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, eAx, eY), duration: cd, technique: 'header', second: true, say: def.name + ' heads it out, but only as far as ' + att.name + '...' });
          bAx = eAx; bY = eY; carrier = att; lastArrival = cArr; arrivedAt = { ax: eAx, y: eY };
          return shoot(team, dir, cArr + (rq() < 0.6? 0.12 : 1.3), 'first-time', 0, pickWeighted(rnd, outcomeTable('long')), until, {});
        }
        const near = which==='near';
        const tY = clampY(0.5 + (near? side*(0.06 + 0.035*rq()) : -side*(0.09 + 0.06*rq()))), tAx = near? 0.94 + 0.02*rq() : 0.92 + 0.03*rq(), dur = near? 1.7 : 2.2, hz = headZ();
        const say = tn + (near? ' whips the corner in to the near post...' : ' sends the corner deep, beyond the far post...'), tag = near? 'corner-near' : 'corner-far';
        if (roll < 0.28){ const def = defenderNear(other(team), tAx, tY, gk); const arr = crossTo(team, dir, { pl: def, ax: tAx, y: tY }, s, dur, hz, { toTeamId: other(team), psg: tag, text: say }); return clearedBy(def, tAx, tY, hz, arr); }
        const first = nearest(team, tAx, tY, tAx, tY, taker, false); if (!first) return undefined;
        if (near) PSG.cornerNear++; else PSG.cornerFar++;
        // on for another man to finish: across the face of the goal from the near post, back across it from the far post
        const mAx = 0.925 + 0.03*rq(), mY = clampY(0.5 + (near? -side*(0.01 + 0.07*rq()) : -side*(-0.02 + 0.05*rq()))), mate = mateFor(mAx, mY, first);
        if (roll < 0.66 && mate && mate.id!==first.id && (!taker || mate.id!==taker.id) && s + dur + 3 <= until){
          const arr = crossTo(team, dir, { pl: first, ax: tAx, y: tY }, s, dur, hz, { psg: tag, text: say }); carrier = first;
          const fd = 0.55 + 0.2*rq(), z2 = rq() < 0.55? headZ() : VOLLEY_Z, fArr = Math.round((arr + 0.1 + fd)*10)/10;
          illus(EV.CROSS, fArr, { teamId: team, playerId: first.id, toPlayerId: mate.id, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, mAx, mY, z2), duration: fd, technique: 'header', low: true, flick: true, headAs: 'flick', say: first.name + (near? ' flicks it on!' : ' heads it back across goal!') });
          bAx = mAx; bY = mY; carrier = mate; lastArrival = fArr; arrivedAt = { ax: mAx, y: mY };
          const tech = z2 > 0.4? 'header' : 'volley';
          return shoot(team, dir, fArr + 0.12, tech, z2, pickWeighted(rnd, outcomeTable(tech)), until, { close: true });
        }
        // or he goes for goal himself
        const arr = crossTo(team, dir, { pl: first, ax: tAx, y: tY }, s, dur, hz, { psg: tag, text: say }); carrier = first;
        return shoot(team, dir, arr + 0.15, 'header', hz, pickWeighted(rnd, outcomeTable('header')), until, { close: true });
      };
      // a cross from the flank into the box, met by an attacker, cleared by a defender or claimed by the keeper
      const deliverCross = (s, fromCorner, thrown, freeKick) => {
        if (QP && fromCorner){ const shaped = cornerShape(s); if (shaped!==undefined) return shaped; }   // (Stage Q, Q-b2, passage 6)
        const dur0 = fromCorner? 1.9 : r(1.5, 2.0);
        const tx = thrown? { technique: 'throw', from: toAbs(dir, bAx, bY, 2.1/3) } : freeKick? { setPiece: 'fkd' } : {};   // stage C2b: thrown in from the touchline, from above the head
        const over = shotsSoFar >= shotsTarget;                       // the match has had its share of shots: the defence wins more of these
        const hard = shotsSoFar >= shotsTarget + 1;                   // and past it every cross is cleared or claimed (a hard cap, not luck)
        const roll = rnd()*(hard? 0.4 : over? 0.6 : 1);
        const tAx = r(0.9, 0.955), tY = clampY(0.5 + r(-0.14, 0.14));
        // (Stage Q, Q-b2: a free kick from deep is in the air for as long as its length takes)
        const dur = freeKick? Math.round(Math.max(1.6, Math.min(2.6, Math.hypot((tAx - bAx)*PX, (tY - bY)*PY)/16))*10)/10 : dur0;
        const crosses = freeKick? ' swings the free kick into the box...' : ' crosses...';
        if (roll < 0.3){
          // a defender rises first and heads it clear
          const def = defenderNear(other(team), tAx, tY, gk);
          const hz = headZ();
          const arr = crossTo(team, dir, { pl: def, ax: tAx, y: tY }, s, dur, hz, { ...tx, toTeamId: other(team), text: (carrier? carrier.name : teamName(p, team))+crosses });
          // (stage C2b: a header carries some 16 to 25 m and a little to one side, not up to 40 m in 1.2 s; it lands where a man
          // out of the crowded box can get to it. With stage C2 off the old reach stands, so that build is unchanged)
          const away = C2ON? { ax: clampAx(tAx - r(0.15, 0.24)), y: clampY(tY + r(-0.18, 0.18)) } : { ax: clampAx(tAx - r(0.2, 0.35)), y: clampY(tY + r(-0.3, 0.3)) };
          if (arr + 1.3 > until){ turnoverTo(tAx, tY, def); return arr; }
          if (rnd() < 0.25 && arr + 8 <= until && cornerCanBeTaken(Math.ceil(arr + 5.5) + 1)){
            // headed behind for a corner
            const cy = cornerY(tY); const cornerAt = Math.ceil(arr + 5.5);   // time for a man to get across from the other flag
            if (QB2){ const o = behindFrom(dir, toAbs(dir, tAx, tY), tY, qrng('hb', arr));   // (Stage Q, Q-b2, Q2: over the goal line where his header sends it)
              illus(EV.CLEARANCE, Math.round((arr + 0.1 + o.d)*10)/10, { teamId: other(team), playerId: def? def.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, 1, o.y), duration: o.d, technique: 'header', out: 'goal', say: (def? def.name : 'A defender')+' heads it behind.' }); }
            else
            illus(EV.CLEARANCE, arr + 0.1 + 1.0, { teamId: other(team), playerId: def? def.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, CORNER_AX, cy), duration: 1.0, technique: 'header', say: (def? def.name : 'A defender')+' heads it behind.' });
            bAx = CORNER_AX; bY = cy; carrier = cornerTaker(team, cy, toAbs(dir, CORNER_AX, cy), arr + 1.1, cornerAt, null).pl;
            illus(EV.CORNER, cornerAt, Object.assign({ teamId: team, playerId: carrier? carrier.id : null, at: toAbs(dir, CORNER_AX, cy), text: 'Corner to '+teamName(p, team)+'.' }, QB2? { behind: true } : {}));
            cornerPending = true; cornerChance = chanceId; return cornerAt + 1;
          }
          const col = collectorFor(team, away, def);
          illus(EV.CLEARANCE, arr + 0.1 + 1.2, { teamId: other(team), playerId: def? def.id : null, toPlayerId: col? col.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, away.ax, away.y), duration: 1.2, technique: 'header', say: (def? def.name : 'A defender')+' heads it away.' });
          turnoverTo(away.ax, away.y, col); return arr + 1.3 + CONTROL_BEAT;
        }
        if (roll < 0.4){
          // the keeper comes and claims it
          const arr = crossTo(team, dir, { pl: gk, ax: Math.max(tAx, 0.94), y: clampY(0.5 + r(-0.08, 0.08)) }, s, dur, HEAD_Z, { ...tx, toTeamId: other(team), catch: true, text: (carrier? carrier.name : teamName(p, team))+crosses.replace('...', '')+'... claimed by '+gk.name+'.' });
          poss = other(team); bAx = 1-bAx; carrier = gk;
          // and rolls it out
          if (arr + 8 <= until){ const d2 = attackDir(p, poss, arr); const tgt = receiverFor(poss, 0.14, clampY(0.5 + r(-0.3, 0.3)), null); bAx = 0.03; bY = 0.5 + r(-0.05,0.05); passFrom(poss, d2, tgt, arr + 2.5, 1.6); return lastArrival + CONTROL_BEAT; }
          return arr + 3;
        }
        // an attacker meets it: a header (most) or a volley
        const technique = rnd() < (SH? 0.52 : 0.6)? 'header' : 'volley';   // (stage B2: with the record's shots, fewer crosses end in a shot, and fewer of those that do are volleys; a few more are, to keep the mix)
        const z = technique==='header'? headZ() : VOLLEY_Z;
        const att00 = nearest(team, tAx, tY, tAx, tY, carrier, false);
        // (Stage Q, Q-b2: not the man who has just taken the throw: he is still coming in from the touchline)
        const att0 = (psgNot && att00 && att00.id===psgNot.id)? (() => { let b = null, bd = Infinity; for (const pl of onPitch(team)){ if (roleOf(pl)==='GK' || sentOff.has(pl.id) || pl.id===psgNot.id || (carrier && pl.id===carrier.id)) continue; const st = standing(pl, tAx, tY), d = Math.hypot(st.x - tAx, st.y - tY); if (d < bd){ bd = d; b = pl; } } return b || att00; })() : att00;
        const alt0 = (SH && !canShoot(att0))? shooterNear(team, tAx, tY, carrier, undefined, att0) : att0, alt = (psgNot && alt0 && alt0.id===psgNot.id)? att0 : alt0;
        // stage B2: a man in the box with a recorded shot left attacks the cross: it is aimed at the place he is making for, if he
        // can get there (where an event last put him, at a run of six metres a second); otherwise the man it was meant for
        const reach = (pl, ax, y) => { const li = lastAt[pl.id], abs = toAbs(dir, ax, y); return !(li && s - li.t <= 8 && Math.hypot((li.x - abs.x)*PX, (li.y - abs.y)*PY) > 6*(s + dur - li.t)); };
        let cAx = tAx, cY = tY, att = att0;
        if (alt!==att0){ const st = standing(alt, tAx, tY), ax = clampAx(Math.min(0.94, Math.max(0.84, st.x))), y = clampY(0.5 + Math.max(-0.17, Math.min(0.17, st.y - 0.5)));
          if (Math.hypot((st.x - ax)*PX, (st.y - y)*PY) <= 14 && reach(alt, ax, y)){ att = alt; cAx = ax; cY = y; } }
        const arr = crossTo(team, dir, { pl: att, ax: cAx, y: cY }, s, dur, z, { ...tx, text: (carrier? carrier.name : teamName(p, team))+crosses });
        carrier = att;
        return shoot(team, dir, arr + 0.15, technique, z, pickWeighted(rnd, outcomeTable(technique)), until, freeKick? { close: true, noLine: true } : { close: true });
      };
      // (Stage Q, Q-b2, passage 4: in some chances the man on the ball takes on his defender first; what follows is the chance as it would have been, from where he gets to)
      let beat = null;
      if (QP && (kind==='cross' || kind==='cutback' || kind==='through') && !psgQuiet && second + 9 <= until){ const rq = qrng('to', second); if (rq() < QB2_STYLE.TAKEON){ beat = beatHisMan(team, dir, second, until, rq); if (beat){ second = beat.t; if (beat.wide && kind==='through') kind = rq() < 0.6? 'cross' : 'cutback'; if (!beat.wide) kind = 'beaten'; } } }
      switch (kind){
        case 'corner': {
          // the taker swings it in (the corner spot is where the ball lies)
          return deliverCross(second, true);
        }
        case 'beaten': {   // (Stage Q, Q-b2, passage 4: past his man in the middle, he shoots: nobody is near enough to block it)
          return shoot(team, dir, second + 0.1, 'kick', 0, pickWeighted(rnd, outcomeTable((1 - bAx)*PX > 19? 'long' : 'kick')), until, { close: bAx > 0.88, clear: true });
        }
        case 'crossnow': return deliverCross(second);   // (Stage Q, Q-b2: an early cross, from where the ball is)
        case 'fkd': return deliverCross(second, false, false, true);   // (Stage Q, Q-b2, passage 1: a free kick delivered from where the ball lies)
        case 'edge': {   // (Stage Q, Q-b2: struck from the edge of the area, from where the ball is, first time or after a touch)
          const ft = second - lastArrival < 0.5;
          return shoot(team, dir, second, ft? 'first-time' : 'kick', 0, pickWeighted(rnd, outcomeTable(bAx < 0.83? 'long' : ft? 'first-time' : 'kick')), until, { close: bAx > 0.88 });
        }
        case 'cross': {
          // out to the flank first if the ball is not already there
          const wideY = bY < 0.5? r(0.08, 0.2) : r(0.8, 0.92);
          if (Math.abs(bY - 0.5) < 0.28){ passTo(receiver(r(0.82, 0.9), wideY), second, r(1.2, 1.8)); second = lastArrival + CONTROL_BEAT; }
          else second = carryTo(clampAx(Math.max(bAx, r(0.84, 0.9))), clampY(bY + (bY<0.5? -0.03 : 0.03)), second, until - 4.5);
          // stage C2b: sometimes the full-back blocks the cross out for a throw, and the ball goes into the box from a long throw instead
          if (C2ON && second + 25 <= until && !beat && !psgQuiet){ const rc = c2rng('x', second);
            // (Stage Q, Q-b2: fewer crosses are open to this than were, a man who has beaten his defender or is in a passage of his own
            // being left to finish it; so more of those that are open to it are blocked out, and a long throw is as often part of an
            // attacking chance as it was: one in five and more, test-throw.js)
            if (rc() < (QB2? QB2_STYLE.THROW_CROSS : STYLE.THROW_CROSS) && longThrows < STYLE.LONG_MAX){ longThrows++; const def = defenderNear(other(team), bAx, bY, gk), side = bY < 0.5? -1 : 1;
              const o = goOut(other(team), attackDir(p, other(team), second), EV.CLEARANCE, def, 1 - bAx, bY, 1 - clampAx(bAx - 0.02), side, second + 0.4, 0.6);
              const th = takeThrow(team, o.outAt, o.outT, true, rc); th.ev.inChance = true; const out = deliverCross(th.release, false, true);
              { const cx = events.find(e => e.type===EV.CROSS && e.technique==='throw' && e.matchSecond > th.release); if (cx) th.ev.release = Math.round((cx.matchSecond - cx.duration)*1000)/1000; }   // (the cross's own timing: it leaves on the second)
              const nx = events.filter(e => e.matchSecond > th.release && e.matchSecond <= th.release + 4);
              th.ev.outcome = nx.some(e => /^SHOT_|^GOAL$/.test(e.type))? 'chance' : nx.some(e => e.type===EV.CROSS && e.catch)? 'claimed' : 'headed';
              return out; } }
          return deliverCross(second);
        }
        case 'cutback': {
          const sideY = bY < 0.5? r(0.12, 0.2) : r(0.8, 0.88);
          if (!beat){ passTo(receiver(r(0.93, 0.96), sideY), second, r(1.2, 1.8)); second = lastArrival + CONTROL_BEAT; }   // (Stage Q, Q-b2: a man who has beaten his defender goes to the byline himself)
          second = carryTo(0.955, sideY, second, until - 3.5);                 // to the byline
          if (bAx < 0.9) return shoot(team, dir, second, 'kick', 0, pickWeighted(rnd, outcomeTable('kick')), until, {});   // ran out of time to get there: has a go instead
          const edge = receiver(r(0.84, 0.88), clampY(0.5 + r(-0.08, 0.08)));
          if (rnd() < 0.15){ // cut out at the near post
            const def = defenderNear(other(team), edge.ax + 0.03, edge.y, gk);
            illus(EV.INTERCEPTION, Math.ceil(second + 1.1), { teamId: team, playerId: carrier? carrier.id : null, toPlayerId: def? def.id : null, from: toAbs(dir, bAx, bY), to: toAbs(dir, edge.ax + 0.03, edge.y), duration: 1.1, text: (def? def.name : 'A defender')+' reads it and cuts it out.' });
            turnoverTo(edge.ax + 0.03, edge.y, def); return Math.ceil(second + 1.1) + CONTROL_BEAT;
          }
          passTo(edge, second, 1.1, { text: (carrier? carrier.name : 'The ball')+' pulls it back...' }); second = lastArrival + 0.1;
          return shoot(team, dir, second, 'first-time', 0, pickWeighted(rnd, outcomeTable('first-time')), until, { close: true });
        }
        case 'long': {
          // with no lean a shot from range is only ever chosen short of 0.76, so the line below moves nothing. Leaning, a side that
          // shoots on sight also shoots from the edge of the area and from wide: from where the ball is (it must never jump back)
          if (!chanceHere) bAx = clampAx(Math.min(bAx, 0.78));
          return shoot(team, dir, second, 'kick', 0, pickWeighted(rnd, outcomeTable('long')), until, {});
        }
        default: {   // 'through': a ball in behind for a runner, or a dribble and shot if already close
          if (bAx < 0.84){
            const run = receiver(r(0.86, 0.93), clampY(0.5 + r(-0.2, 0.2)));
            // Work it in: the ball is slid a few metres beyond a runner who stands short of the area, so the shot is taken inside it
            if (chanceWork && run.ax < STYLE.WORK_TO) run.ax = Math.min(STYLE.WORK_TO, run.ax + STYLE.WORK_REACH);
            const roll = rnd();
            if (roll < 0.14){
              // a defender steps in front of it
              const def = defenderNear(other(team), run.ax - 0.03, run.y, gk);
              illus(EV.INTERCEPTION, Math.ceil(second + 1.4), { teamId: team, playerId: carrier? carrier.id : null, toPlayerId: def? def.id : null, from: toAbs(dir, bAx, bY), to: toAbs(dir, run.ax - 0.03, run.y), duration: 1.4, text: (def? def.name : 'A defender')+' intercepts.' });
              turnoverTo(run.ax - 0.03, run.y, def); return Math.ceil(second + 1.4) + CONTROL_BEAT;
            }
            passTo(run, second, r(1.2, 1.7), { text: (carrier? carrier.name : 'A ball')+' slides it through for '+run.pl.name+'.' });
            if (roll < 0.26){
              // a last-ditch sliding tackle as he shapes to shoot
              const def = defenderNear(other(team), run.ax, run.y, gk);
              const s = lastArrival + 0.9;
              illus(EV.TACKLE, Math.round(s*2)/2, { teamId: other(team), playerId: def? def.id : null, at: toAbs(dir, run.ax, run.y), slide: true, text: (def? def.name : 'A defender')+' slides in. Last-ditch stuff.' });
              turnoverTo(run.ax, run.y, def); return Math.round(s*2)/2 + 2.5;
            }
            const firstTime = rnd() < 0.45;
            second = lastArrival + (firstTime? 0.1 : CONTROL_BEAT);
            return shoot(team, dir, second, firstTime? 'first-time' : 'kick', 0, pickWeighted(rnd, outcomeTable(firstTime? 'first-time' : 'kick')), until, { close: bAx > 0.88 });
          }
          bAx = clampAx(bAx + r(0.01, 0.04)); bY = clampY(bY + r(-0.05, 0.05));
          return shoot(team, dir, second, 'kick', 0, pickWeighted(rnd, outcomeTable('kick')), until, { close: true });
        }
      }
    }

    // ---- the official goal: a scripted finish that lands at `until` exactly ----
    // how a goal can be finished, by the time available before the official second
    // Stage B2: two kinds of goal begin with another man's shot (parried behind for the corner; parried or off the woodwork for
    // the rebound). They are chosen only when a team-mate has such a shot left in the record.
    const leadShot = (team, scorer, outcome) => !SH || onPitch(team).some(pl => (!scorer || pl.id!==scorer.id) && roleOf(pl)!=='GK' && canShoot(pl, outcome));
    const goalKinds = (scorer, room, team) => ({ through: 34, crossHeader: (scorer && room >= 9)? 12 : 0, crossVolley: (scorer && room >= 9)? 6 : 0, cornerHeader: (scorer && room >= 19 && leadShot(team, scorer, 'parry'))? 6 : 0, rebound: (scorer && room >= 10 && (leadShot(team, scorer, 'parry') || leadShot(team, scorer, 'post')))? 12 : 0, solo: 10, long: 8 });
    const GOAL_RESERVE = { through: 8, crossHeader: 10, crossVolley: 10, cornerHeader: 20, rebound: 11, solo: 8, long: 8 };   // seconds the finish needs
    let lastGoalKind = null;
    function scoreGoal(team, dir, second, until, goal, kindWanted, pass){
      const s = goal.s; const scorer = s.playerId? p.players.find(x=>x.id===s.playerId) : null;
      const gk = gkOf(other(team));
      const room = until - second;
      const receiver = (wantAx, wantY, mustBe) => receiverFor(team, wantAx, wantY, mustBe);
      const text = (s.playerName||'Goal')+' scores for '+teamName(p, team)+(s.period==='extraTime'? ' in extra time' : '')+'!';
      const goalTo = () => toAbs(dir, 1, 0.5 + r(-0.045, 0.045), r(0.05, 0.5));
      const finish = (fromAx, fromY, z0, technique, dur) => {
        const who = s.playerName || 'The striker';
        const say = technique==='header'? who+' rises to head it...' : technique==='volley'? who+' volleys!' : technique==='first-time'? who+' hits it first time!' : who+' shoots!';
        official(EV.GOAL, until, { teamId: team, playerId: s.playerId, playerName: s.playerName, minute: s.minute, period: s.period, from: toAbs(dir, fromAx, fromY, z0 || undefined), to: goalTo(), duration: dur, technique, eventRef: s.eventId, say, text });
        poss = other(team); bAx = 0.5; bY = 0.5; carrier = null;
        return until;
      };
      let onBall = scorer && carrier && scorer.id===carrier.id;
      const kinds = goalKinds(scorer, room, team);
      const kindNatural = room < 6? 'solo' : (kindWanted && kinds[kindWanted])? kindWanted : pickWeighted(rnd, kinds);
      const kind = pass && pass.kind? pass.kind : kindNatural;   // played to its passport
      lastGoalKind = kind;
      // a scorer who already has the ball with time in hand lays it off and gets it back, rather than dribbling for ten seconds
      if (onBall && room >= 8 && (kind==='through' || kind==='solo' || kind==='long')){
        const mate = receiver(clampAx(bAx + r(-0.04, 0.06)), clampY(bY + r(-0.25, 0.25)), null);
        passFrom(team, dir, mate, second, r(1.0, 1.4)); second = lastArrival + CONTROL_BEAT; onBall = false;
      }
      switch (kind){
        case 'crossHeader': case 'crossVolley': {
          const header = kind==='crossHeader';
          const wideY = bY < 0.5? r(0.08, 0.2) : r(0.8, 0.92);
          const crossDur = 1.8, finDur = header? 0.8 : 0.7; const z = header? headZ() : VOLLEY_Z;
          const crossArr = Math.round((until - finDur - 0.2)*10)/10;   // the cross lands, the finish is immediate
          const crossLaunch = crossArr - crossDur;
          // (Stage Q, Q-b2, passage 1: the man on the ball is brought down within reach of the box, and the free kick is delivered for the scorer)
          const fkAsWas = !!goal.fkAsWas;   // (a leaning match plays the plain one's free kick with less time in hand, or from a place a little outside the usual, rather than not at all)
          if (QB2 && goal.fkWant && scorer && carrier && carrier.id===scorer.id && crossLaunch - second >= (fkAsWas? 9.6 : 11.6)){   // (the scorer has it: he lays it off first, and the man he gives it to is brought down)
            const mate = receiver(clampAx(bAx + r(-0.04, 0.03)), clampY(bY + (bY < 0.5? 1 : -1)*r(0.06, 0.16)), null); if (mate.pl.id!==scorer.id){ passFrom(team, dir, mate, Math.round(second*10)/10, 1.0, {}, true); second = lastArrival + 1.2; } }
          if (QB2 && goal.fkWant && carrier && roleOf(carrier)!=='GK' && (!scorer || carrier.id!==scorer.id) && crossLaunch - second >= (fkAsWas? 8.6 : 10.6) && ((bAx >= 0.56 && bAx <= 0.86) || fkAsWas)){
            // (he runs at the defence first when he is straight in front of goal, where a free kick would be shot: he is brought down out towards the flank)
            if (!fkReach()){ const wy = clampY(0.5 + (bY < 0.5? -1 : 1)*(0.2 + 0.06*qrng('gfy', until)())); second = carryTo(clampAx(Math.min(0.8, Math.max(0.68, bAx))), wy, second, second + 2.2); }
          }
          if (QB2 && goal.fkWant && fkAsWas && !fkReach()){ bAx = clampAx(Math.max(0.6, Math.min(bAx, 0.8))); if (Math.abs(bY - 0.5) < 0.2) bY = clampY(0.5 + (bY < 0.5? -1 : 1)*0.22); }
          if (QB2 && goal.fkWant && carrier && roleOf(carrier)!=='GK' && (!scorer || carrier.id!==scorer.id) && fkReach() && crossLaunch - second >= (fkAsWas? 6.2 : 8.4)){
            const fT = Math.round(second) + 1, at = toAbs(dir, bAx, bY), victim = carrier; let fouler = defenderNearAt(other(team), bAx, bY, at, fT);
            if (fkAsWas && (!fouler || sentOff.has(fouler.id) || roleOf(fouler)==='GK')){ fouler = null; let bd = Infinity; for (const pl of onPitch(other(team))){ if (roleOf(pl)==='GK' || sentOff.has(pl.id)) continue; const st = standing(pl, 1 - bAx, bY), d = Math.hypot((1 - st.x - bAx)*PX, (st.y - bY)*PY); if (d < bd){ bd = d; fouler = pl; } } }
            let taker = null, bd = Infinity; for (const pl of onPitch(team)){ const role = roleOf(pl); if (role==='GK' || sentOff.has(pl.id) || (scorer && pl.id===scorer.id)) continue; const st = standing(pl, bAx, bY);
              const d = Math.hypot((st.x - bAx)*PX, (st.y - bY)*PY) + (role==='FWD'? 30 : (role==='DEF' && Math.abs(anchors[pl.id].y - 0.5) < 0.2)? 14 : 0); if (d < bd){ bd = d; taker = pl; } }
            if (fouler && taker && !sentOff.has(fouler.id) && roleOf(fouler)!=='GK'){ const rq = qrng('gfl', until), lines = [' brings down ', ' trips ', ' pulls back ', ' catches '];
              const tAx = r(0.9, 0.95), tY = clampY(0.5 + r(-0.1, 0.1)), dur = Math.round(Math.max(1.6, Math.min(2.6, Math.hypot((tAx - bAx)*PX, (tY - bY)*PY)/16))*10)/10, kickAt = Math.round((crossArr - dur)*10)/10;
              const fe = illus(EV.FOUL, fT, { teamId: other(team), playerId: fouler.id, victimId: victim.id, at, mild: true, psg: 'freekick', fkd: { takerId: taker.id, teamId: team, spot: at, kickAt }, text: fouler.name + lines[Math.floor(rq()*lines.length)] + victim.name + ': a free kick to ' + teamName(p, team) + ', within reach of the box.' }); void fe;
              carrier = taker; PSG.freekick++;
              illus(EV.CROSS, crossArr, { teamId: team, playerId: taker.id, toPlayerId: scorer.id, from: at, to: toAbs(dir, tAx, tY, z), duration: dur, setPiece: 'fkd', text: taker.name + ' swings the free kick into the box for ' + scorer.name + '...' });
              carrier = scorer; bAx = tAx; bY = tY; const out = finish(tAx, tY, z, header? 'header' : 'volley', finDur);
              { const g = events[events.length - 1]; if (g && g.type===EV.GOAL) g.psg = 'freekick'; } return out; } }
          // the crosser is a wide man, never the scorer; the ball reaches him in time to deliver (room >= 9 guarantees it)
          const wideMan = nearest(team, 0.86, wideY, 0.86, wideY, scorer, false);
          const crosserTarget = receiver(r(0.82, 0.9), wideY, wideMan);
          if (!carrier || carrier.id!==wideMan.id){ const dur = Math.min(1.8, Math.max(1.0, crossLaunch - CONTROL_BEAT - 1 - second)); passFrom(team, dir, crosserTarget, second, dur); }
          else carryTo(crosserTarget.ax, crosserTarget.y, second, crossLaunch - 0.3);
          const tAx = r(0.9, 0.95), tY = clampY(0.5 + r(-0.1, 0.1));
          illus(EV.CROSS, crossArr, { teamId: team, playerId: carrier? carrier.id : null, toPlayerId: scorer.id, from: toAbs(dir, bAx, bY), to: toAbs(dir, tAx, tY, z), duration: crossDur, text: (carrier? carrier.name : 'The cross')+' crosses for '+scorer.name+'...' });
          carrier = scorer; bAx = tAx; bY = tY;
          return finish(tAx, tY, z, header? 'header' : 'volley', finDur);
        }
        case 'cornerHeader': {
          // a shot by a teammate is parried behind, the corner comes in and the scorer heads it home (room >= 19)
          const held = (pass && reserved[s.eventId] && byId[reserved[s.eventId].id]) || null;          // stage B2: in a leaning match, the man who took this shot in the plain one (his shot was kept for it)
          const other1 = held || shooterNear(team, 0.85, 0.5, scorer, 'parry', nearest(team, 0.85, 0.5, 0.85, 0.5, scorer, false) || carrier);
          const cornerAt = until - 9, finDur = 0.8, crossDur = 1.9;
          if (!carrier || carrier.id!==other1.id){ passFrom(team, dir, { pl: other1, ax: clampAx(Math.max(bAx, r(0.8, 0.86))), y: clampY(0.5 + r(-0.2, 0.2)) }, second, 1.2); second = lastArrival + 0.3; }
          else second = carryTo(Math.max(bAx, r(0.8, 0.86)), clampY(0.5 + r(-0.2, 0.2)), second, cornerAt - 8);
          const shotSec = Math.max(second + 0.9, cornerAt - 7);
          const saveY = 0.5 + r(-0.06, 0.06), saveZ = r(0.2, 0.6); const cy = cornerY(saveY);
          shotsSoFar++; if (SH && !held){ if (!canShoot(other1, 'parry')) overdrawn++; spend(other1, 'parry'); } if (log && log[s.eventId] && other1) log[s.eventId].lead = { id: other1.id, k: 'on' }; illus(EV.SHOT_SAVED, Math.round(shotSec), { teamId: team, playerId: other1? other1.id : null, keeperId: gk.id, from: toAbs(dir, bAx, bY), to: toAbs(dir, 0.985, saveY, saveZ), duration: 0.9, save: 'parry', technique: 'kick', say: (other1? other1.name : 'A shot')+' shoots!', text: gk.name+' parries it behind!' });
          if (QB2){ const hand = toAbs(dir, 0.985, saveY, saveZ), o = behindFrom(dir, hand, saveY, qrng('gc', shotSec));   // (Stage Q, Q-b2, Q2: parried behind where the save sends it)
            illus(EV.DEFLECTION, Math.round((Math.round(shotSec) + o.d)*10)/10, { teamId: other(team), playerId: null, byId: gk.id, from: hand, to: toAbs(dir, 1, o.y), duration: o.d, out: 'goal', text: null }); }
          else
          illus(EV.DEFLECTION, cornerAt - 1, { teamId: other(team), playerId: null, from: toAbs(dir, 0.985, saveY, saveZ), to: toAbs(dir, CORNER_AX, cy), duration: Math.max(0.8, cornerAt - 1 - (Math.round(shotSec) + 0.5)), text: null });
          // the ball is dead a second before the corner used to be given, which left its taker no time to reach the flag; the
          // corner is now given when he can be there (never later than four seconds before the goal: the cross needs them)
          const tk = cornerTaker(team, cy, toAbs(dir, CORNER_AX, cy), cornerAt - 1, cornerAt, scorer); const taker = tk.pl;
          const givenAt = !cure('C')? cornerAt : Math.min(until - 4, Math.max(cornerAt, Math.ceil(cornerAt - 1 + CORNER_START + Math.max(0, tk.far - CORNER_NEAR)/CORNER_RUN)));
          illus(EV.CORNER, givenAt, Object.assign({ teamId: team, playerId: taker? taker.id : null, at: toAbs(dir, CORNER_AX, cy), text: 'Corner to '+teamName(p, team)+'.' }, QB2? { behind: true } : {}));
          carrier = taker; bAx = CORNER_AX; bY = cy;
          const crossArr = Math.round((until - finDur - 0.2)*10)/10; const tAx = r(0.9, 0.95), tY0 = clampY(0.5 + r(-0.1, 0.1)); const hz = headZ();
          // (Stage Q, Q-b2, passage 6: flicked on at the near post for the scorer, or the scorer at the far post from a deep corner; else as before)
          const gq = QP? qrng('gcs', until) : null, gx = gq? gq() : 1, GC = QB2_STYLE.GOAL_CORNER, cside = cy < 0.5? -1 : 1, tn = taker? taker.name : 'The corner';
          const nearAsWas = !!(pass && pass.psg==='corner-near');   // (in a leaning match: as it was in the plain one)
          if (gq && (pass? nearAsWas : (gx < GC.near && givenAt <= until - 5))){
            const nAx = 0.94 + 0.02*gq(), nY = clampY(0.5 + cside*(0.06 + 0.035*gq())), fd = 0.6 + 0.1*gq(), nArr = Math.round((crossArr - 0.1 - fd)*10)/10; let first = nearest(team, nAx, nY, nAx, nY, scorer, false);
            if (nearAsWas && (!first || (taker && first.id===taker.id) || first.id===scorer.id)){ first = null; let bd = Infinity; for (const pl of onPitch(team)){ if (roleOf(pl)==='GK' || sentOff.has(pl.id) || pl.id===scorer.id || (taker && pl.id===taker.id)) continue; const st = standing(pl, nAx, nY), d = Math.hypot((st.x - nAx)*PX, (st.y - nY)*PY); if (d < bd){ bd = d; first = pl; } } }
            if (first && (!taker || first.id!==taker.id) && first.id!==scorer.id){ const tY = clampY(0.5 - cside*(0.01 + 0.06*gq())), hz1 = headZ();
              illus(EV.CROSS, nArr, { teamId: team, playerId: taker? taker.id : null, toPlayerId: first.id, from: toAbs(dir, bAx, bY), to: toAbs(dir, nAx, nY, hz1), duration: 1.7, psg: 'corner-near', text: tn + ' whips the corner in to the near post...' });
              illus(EV.CROSS, crossArr, { teamId: team, playerId: first.id, toPlayerId: scorer.id, from: toAbs(dir, nAx, nY, hz1), to: toAbs(dir, tAx, tY, hz), duration: Math.round((crossArr - nArr - 0.1)*10)/10, technique: 'header', low: true, flick: true, headAs: 'flick', say: first.name + ' flicks it on!' });
              carrier = scorer; bAx = tAx; bY = tY; PSG.cornerNear++; const out = finish(tAx, tY, hz, 'header', finDur); { const g = events[events.length - 1]; if (g && g.type===EV.GOAL) g.psg = 'corner-near'; } return out; } }
          const far = !!(gq && (pass? pass.psg==='corner-far' : (gx >= GC.near && gx < GC.near + GC.far))), tY = far? clampY(0.5 - cside*(0.085 + 0.05*gq())) : tY0, cd = far? 2.2 : crossDur;
          illus(EV.CROSS, crossArr, Object.assign({ teamId: team, playerId: taker? taker.id : null, toPlayerId: scorer.id, from: toAbs(dir, bAx, bY), to: toAbs(dir, tAx, tY, hz), duration: cd, text: far? tn + ' sends the corner deep, beyond the far post...' : (taker? taker.name : 'The corner')+' swings it in...' }, far? { psg: 'corner-far' } : {}));
          carrier = scorer; bAx = tAx; bY = tY;
          if (far){ PSG.cornerFar++; const out = finish(tAx, tY, hz, 'header', finDur); { const g = events[events.length - 1]; if (g && g.type===EV.GOAL) g.psg = 'corner-far'; } return out; }
          return finish(tAx, tY, hz, 'header', finDur);
        }
        case 'rebound': {
          // a teammate's shot comes back off the keeper or the post and the scorer is first to it
          const held = (pass && reserved[s.eventId] && byId[reserved[s.eventId].id]) || null;          // stage B2: as for the corner above
          const first0 = nearest(team, 0.86, 0.5, 0.86, 0.5, scorer, false) || carrier; const first = held || ((SH && !canShoot(first0))? shooterNear(team, 0.86, 0.5, scorer, undefined, first0) : first0);   // stage B2: a man with a recorded shot left
          const finDur = 0.7; const reboundAt = until - finDur - 1.2;          // the scorer has 1.2 s on the loose ball
          const shotSec = Math.round((reboundAt - 1.0)*2)/2;
          if (first && (!carrier || carrier.id!==first.id)){ passFrom(team, dir, { pl: first, ax: clampAx(Math.max(bAx, r(0.8, 0.86))), y: clampY(0.5 + r(-0.15, 0.15)) }, second, 1.3); second = lastArrival + CONTROL_BEAT; }
          else second = carryTo(Math.max(bAx, r(0.8, 0.86)), bY, second, shotSec - 0.5);
          carrier = first || carrier;
          const rAx = r(0.88, 0.93), rY = clampY(0.5 + r(-0.12, 0.12));
          const woodworkDrawn = rnd() < 0.4; let woodwork = pass && pass.woodwork!==undefined? pass.woodwork : woodworkDrawn;   // played to its passport
          if (SH && !held && first && !canShoot(first, woodwork? 'post' : 'parry') && canShoot(first, woodwork? 'parry' : 'post')) woodwork = !woodwork;   // stage B2: the kind of shot he has left
          if (log && log[s.eventId]){ log[s.eventId].woodwork = woodwork; if (first) log[s.eventId].lead = { id: first.id, k: woodwork? 'off' : 'on' }; }
          if (SH && !held){ if (!canShoot(first, woodwork? 'post' : 'parry')) overdrawn++; spend(first, woodwork? 'post' : 'parry'); }
          const hit = woodwork? toAbs(dir, 0.999, 0.5 + (rnd()<0.5? -1 : 1)*POST_Y, r(0.1, 0.6)) : toAbs(dir, 0.985, 0.5 + r(-0.07, 0.07), r(0.1, 0.5));
          shotsSoFar++; if (woodwork) illus(EV.SHOT_POST, shotSec, { teamId: team, playerId: first? first.id : null, keeperId: gk.id, from: toAbs(dir, bAx, bY), to: hit, duration: 0.8, woodwork: 'post', technique: 'kick', say: (first? first.name : 'A shot')+' shoots!', text: 'Off the post!' });
          else illus(EV.SHOT_SAVED, shotSec, { teamId: team, playerId: first? first.id : null, keeperId: gk.id, from: toAbs(dir, bAx, bY), to: hit, duration: 0.8, save: 'parry', technique: 'kick', say: (first? first.name : 'A shot')+' shoots!', text: gk.name+' parries!' });
          illus(EV.DEFLECTION, reboundAt, { teamId: other(team), playerId: null, from: hit, to: toAbs(dir, rAx, rY), duration: reboundAt - shotSec, rebound: true, text: null });
          carrier = scorer; bAx = rAx; bY = rY;
          return finish(rAx, rY, 0, 'first-time', finDur);
        }
        case 'long': {
          if (scorer && (!carrier || carrier.id!==scorer.id) && until - second > 5){ passFrom(team, dir, receiver(clampAx(Math.max(0.66, bAx)), clampY(0.5 + r(-0.2, 0.2)), scorer), second, 1.4); second = lastArrival + CONTROL_BEAT; }
          carryTo(clampAx(Math.min(Math.max(bAx, 0.7), 0.8)), clampY(0.5 + (bY - 0.5)*0.6), second, until - 1.2); carrier = scorer || carrier;   // in towards the goal, from twenty to thirty metres
          return finish(bAx, bY, 0, 'kick', 1.2);
        }
        case 'solo': {
          const beatAsWas = !!(pass && pass.beat), beatWant = !!(QP && C1ON && scorer && (pass? beatAsWas : qrng('gs', until)() < QB2_STYLE.GOAL_TAKEON));   // (in a leaning match: as it was in the plain one)   // (Stage Q, Q-b2, passage 4: he sets off with it as soon as he has it under control)
          if (scorer && (!carrier || carrier.id!==scorer.id) && until - second > 5){ passFrom(team, dir, receiver(clampAx(Math.max(0.74, bAx)), clampY(0.5 + r(-0.2, 0.2)), scorer), second, 1.4); second = lastArrival + (beatWant? 0.8 : CONTROL_BEAT); }
          const A0 = { ax: bAx, y: bY }, hadIt = !!(scorer && carrier && carrier.id===scorer.id);
          carryTo(clampAx(Math.max(bAx, 0.84) + r(0, 0.04)), clampY(0.5 + (bY - 0.5)*0.5), second, until - 1.0); carrier = scorer || carrier;
          // (Stage Q, Q-b2, passage 4: on some of these runs he beats a defender on the way)
          if (beatWant && (hadIt || beatAsWas)){ const d = Math.hypot((bAx - A0.ax)*PX, (bY - A0.y)*PY), T = until - 1.0 - second;
            if ((d >= 6 && T >= 2.0) || (beatAsWas && d >= 1.5 && T >= 1.0)){ const f = 0.42, M = { ax: A0.ax + (bAx - A0.ax)*f, y: A0.y + (bY - A0.y)*f }, tm = Math.round((second + T*f)*10)/10; let opp = defenderNearAt(other(team), M.ax, M.y, toAbs(dir, M.ax, M.y), tm);
              if (beatAsWas && (!opp || sentOff.has(opp.id) || roleOf(opp)==='GK')){ opp = null; let bd = Infinity; for (const pl of onPitch(other(team))){ if (roleOf(pl)==='GK' || sentOff.has(pl.id)) continue; const st = standing(pl, 1 - M.ax, M.y), dd = Math.hypot((1 - st.x - M.ax)*PX, (st.y - M.y)*PY); if (dd < bd){ bd = dd; opp = pl; } } }
              if (opp && !sentOff.has(opp.id) && roleOf(opp)!=='GK'){ illus(EV.TAKE_ON, tm, { teamId: team, playerId: scorer.id, defenderId: opp.id, at: toAbs(dir, M.ax, M.y), from: toAbs(dir, A0.ax, A0.y), jockeyFrom: Math.max(lastArrival + 0.3, tm - 2.6), outcome: 'beat', side: qrng('gs2', until)() < 0.5? 1 : -1, psg: 'takeon', text: scorer.name + ' takes on ' + opp.name + ' and goes past him!' });
                PSG.takeon++; if (log && log[s.eventId]) log[s.eventId].beat = true; const out = finish(bAx, bY, 0, 'kick', 1.0); { const g = events[events.length - 1]; if (g && g.type===EV.GOAL) g.psg = 'takeon'; } return out; } } }
          return finish(bAx, bY, 0, 'kick', 1.0);
        }
        default: {   // through ball to the scorer, struck first time or after a touch
          const firstTimeDrawn = rnd() < 0.5; let firstTime = pass && pass.firstTime!==undefined? pass.firstTime : firstTimeDrawn; if (log && log[s.eventId]) log[s.eventId].firstTime = firstTime; const finDur = 1.0;
          // (Stage Q, Q-b2: in a leaning match the finish is the one it was in the plain one. Whether it is struck first time turns on
          // who has the ball when the finish begins, and a goal on the break leaves that to where the break's last ball went: so a
          // scorer who has it and is to strike it first time lays it off and gets it back; one who is to take a touch takes one)
          const asWas = (QP && pass && pass.technique && pass.kind===kind)? pass.technique==='first-time' : null;
          if (asWas===true && scorer && onBall && until - second > 5.7){ const rq = qrng('gl', until), mate = receiver(clampAx(bAx - 0.03 + 0.06*rq()), clampY(bY + (rq() - 0.5)*0.4), null);
            if (mate.pl.id!==scorer.id){ passFrom(team, dir, mate, Math.round(second*10)/10, 1.1, {}, true); second = lastArrival + 0.5; onBall = false; } }
          if (asWas!==null) firstTime = asWas;
          if (scorer && !onBall && until - second > 4){
            const arr = Math.round((until - finDur - (firstTime? 0.2 : CONTROL_BEAT))*10)/10; const dur = Math.min(1.8, Math.max(1.0, arr - second));
            const tgt = receiver(r(0.85, 0.92), clampY(0.5 + r(-0.18, 0.18)), scorer); tgt.ax = Math.max(tgt.ax, 0.8);
            passFrom(team, dir, tgt, arr - dur, dur, { text: (carrier? carrier.name : 'A pass')+' slides it through for '+scorer.name+'...' }, true);
          } else { carryTo(clampAx(Math.max(bAx, 0.8) + r(0, 0.04)), bY, second, until - finDur); carrier = scorer || carrier; }
          return finish(bAx, bY, 0, firstTime && scorer && !onBall? 'first-time' : 'kick', finDur);
        }
      }
    }

    // ---- Stage Q, Q-b2: the connected passages (see QB2_STYLE above) ----
    const PSG = { counter: 0, takeon: 0, throwin: 0, freekick: 0, second: 0, cornerNear: 0, cornerFar: 0, cornerSecond: 0 };   // (how many of each this match has had)
    // Every attempt in a passage is one of its taker's recorded shots, so a passage needs the record's shots: a record without them
    // (one from a build before stage B2) is presented with Q-b2's corrections and none of its passages
    const QP = QB2 && !!SH;
    const appetiteNow = at => { const left = Math.max(1, (end - at)/26); return shotsSoFar >= shotsTarget + 1? 0 : Math.max(0.005, Math.min(0.7, (shotsTarget - shotsSoFar)/left)); };
    let psgQuiet = false;   // (inside a passage: its cross is not blocked out for a long throw as well)
    let psgNot = null;      // (a man a passage's cross is not for: the thrower, who is still coming in from the touchline)
    // About where a man is at second `at` (his own side's frame): where an event last put him, if that was within six seconds;
    // else his place in his side's shape for where the ball is. And whether he can be at a point by a given second, from there: at
    // some six metres a second, having set off a little before (the movement planner starts a man for a ball that is coming to him
    // as soon as it is on its way). A passage played at pace is put together from men who can be where it needs them: at the pace
    // of ordinary play every man is in his place in the shape, and the script could take that for granted; on a break he is not.
    const aboutAt = (pl, at) => { const li = lastAt[pl.id], d = attackDir(p, pl.teamId, at); if (li && at - li.t <= 6) return { ax: d===1? li.x : 1 - li.x, y: li.y }; const st = standing(pl, pl.teamId===poss? bAx : 1 - bAx, bY); return { ax: st.x, y: st.y }; };
    // 5. The break. The ball has just been won (possession, ball and carrier are the winner's) in his own half or in midfield, with
    // the match still wanting chances and a man up the pitch with a shot left in the record. The winner brings it out a few
    // strides (or gives it to a man beside him, who does), and it is played forward early into the path of the man the break is
    // for, as far on as he can get to; he runs on with it and shoots, from the edge of the area or nearer. Nobody is asked to be
    // where he cannot be: no cross into a box nobody has reached, no lay-off to a man forty metres behind the play, no block by a
    // defender who is still upfield. `ev` is the tackle or the pass cut out: the passage begins there.
    const breakOut = (wonAt, until, ev, how) => {
      if (!QP || !carrier || roleOf(carrier)==='GK' || sentOff.has(carrier.id) || restartHeld) return null;
      if (!(bAx > 0.2 && bAx < 0.58) || wonAt + 14 > until) return null;
      const rq = qrng('br', wonAt); if (rq() >= Math.min(0.6, appetiteNow(wonAt)*QB2_STYLE.COUNTER)) return null;
      const team = poss, dir = attackDir(p, team, wonAt), winner = carrier, W = { ax: bAx, y: bY };
      // the man it is for: one with a recorded shot left, as far up the pitch as any (a forward first)
      let S = null, best = -1; for (const pl of onPitch(team)){ if (pl.id===winner.id || roleOf(pl)==='GK' || sentOff.has(pl.id) || !canShoot(pl)) continue; const q = aboutAt(pl, wonAt); if (q.ax < W.ax + 0.04) continue;
        const sc = q.ax + (roleOf(pl)==='FWD'? 0.1 : 0) - Math.abs(q.y - W.y)*0.12; if (sc > best){ best = sc; S = { pl, q }; } }
      if (!S) return null;
      // a man beside the winner who may bring it out instead (within reach, and not the man it is for)
      let M = null; if (rq() < 0.35){ let bd = Infinity; for (const pl of onPitch(team)){ if (pl.id===winner.id || pl.id===S.pl.id || roleOf(pl)==='GK' || sentOff.has(pl.id)) continue; const q = aboutAt(pl, wonAt), d = Math.hypot((q.ax - W.ax)*PX, (q.y - W.y)*PY); if (d >= 7 && d <= 15 && q.ax > W.ax - 0.04 && d < bd){ bd = d; M = { pl, q }; } } }
      // into his path: as far on as he can have run since it was won, short of the area. All of it is worked out before any of it
      // is drawn, so that a break that is announced is a break that happens: the man who brings it out (the winner, or the man beside
      // him), how far he brings it, where the ball forward lands and how long it is in the air
      const pathAx = at2 => Math.min(0.835, S.q.ax + Math.min(18, 4.8*(at2 - wonAt))/PX);
      const cd = 4 + 4*rq(), cy = (rq() - 0.5)*0.05, mDur = 1.0 + 0.3*rq(), from0 = M? { ax: clampAx(M.q.ax + 0.02), y: clampY(M.q.y) } : W;
      const sOut = (M? Math.ceil((wonAt + 1.3 + mDur)*10)/10 + 1.1 : wonAt + 1.3) + 0.3 + cd/4.6, outAx = clampAx(from0.ax + cd/PX), outY = clampY(from0.y + cy);
      const tAx = clampAx(pathAx(sOut + 1.7)), tY = clampY(S.q.y + Math.max(-0.12, Math.min(0.12, 0.5 - S.q.y))), dist = Math.hypot((tAx - outAx)*PX, (tY - outY)*PY);
      if (tAx < outAx + 0.1 || tAx < 0.6 || dist > 50 || sOut + 9 > until) return null;
      const id = beginChance(); if (ev){ ev.chanceId = id; ev.psg = 'counter'; ev.text = how==='int'? winner.name + ' cuts it out, and ' + teamName(p, team) + ' break!' : winner.name + ' wins it, and ' + teamName(p, team) + ' break!'; }
      PSG.counter++;
      let s = wonAt + 1.3;
      if (M){ passFrom(team, dir, { pl: M.pl, ax: from0.ax, y: from0.y }, Math.round(s*10)/10, mDur, { counter: true }, true); s = lastArrival + 1.1; }
      s = carryTo(outAx, outY, s + 0.3, s + 0.3 + cd/4.6);
      const bringer = carrier, dur = Math.round(Math.max(1.0, Math.min(2.7, dist/17))*10)/10;
      passFrom(team, dir, { pl: S.pl, ax: tAx, y: tY }, Math.round(s*10)/10, dur, { text: bringer.name + (dist > 28? ' sends it long for ' : ' plays it forward early for ') + S.pl.name + '.', counter: true }, true);
      s = lastArrival + 0.9;
      // he runs on with it at goal: to the edge of the area or nearer, and shoots
      { const sp = shootPlan(team), goAx = clampAx(Math.min(0.895, Math.max(bAx + (sp > 0? 2 : sp < 0? 4.5 : 3)/PX, (sp > 0? 0.77 : sp < 0? 0.805 : 0.765) + (sp < 0? 0.085 : 0.1)*rq()))), goY = clampY(bY + (0.5 - bY)*(0.25 + 0.3*rq())), d = Math.hypot((goAx - bAx)*PX, (goY - bY)*PY); carryTo(goAx, goY, s, s + d/4.6); s = s + d/4.6; }   // (time in hand: he is running on to a ball played into space)
      const far = (1 - bAx)*PX > 19;
      const out = shoot(team, dir, s + 0.1, 'kick', 0, pickWeighted(rnd, outcomeTable(far? 'long' : 'kick')), until, { close: bAx > 0.88, clear: true }); endChance(); return out;
    };
    // 4. A man beats his defender. He runs at him (down the line when he is wide, at the edge of the area when he is not), cuts past
    // him and is away; what he does with it is the chance that follows. Returns when he has the ball again past his man, or null
    // when there is no room, no time or no defender to beat.
    const beatHisMan = (team, dir, second, until, rq) => {
      if (!C1ON || !carrier || roleOf(carrier)==='GK' || sentOff.has(carrier.id)) return null;
      const wide = Math.abs(bY - 0.5) > 0.26, A = { ax: bAx, y: bY };
      if (!wide && !canShoot(carrier)) return null;   // (in the middle he beats his man to shoot: only a man with a shot left in the record)
      const sp = shootPlan(team);   // (in the middle he beats his man to shoot: from the edge of the area for a side that shoots on sight, in it for one that works it in)
      const aimAx = wide? Math.min(0.93, Math.max(bAx + 0.1, 0.86)) : sp > 0? Math.min(0.835, Math.max(bAx + 0.08, 0.78)) : sp < 0? Math.min(0.88, Math.max(bAx + 0.09, 0.83)) : Math.min(0.855, Math.max(bAx + 0.085, 0.79)), aimY = wide? (bY < 0.5? 0.1 + 0.08*rq() : 0.9 - 0.08*rq()) : clampY(0.5 + (bY - 0.5)*0.55 + (rq() - 0.5)*0.08);
      const tx = (aimAx - bAx)*PX, ty = (aimY - bY)*PY, dist = Math.hypot(tx, ty); if (dist < 8) return null;
      const ux = tx/dist, uy = ty/dist, d = Math.min(dist, 11 + 5*rq()), f = 0.4 + 0.12*rq(), t0 = Math.round(second*10)/10;
      const M = { ax: clampAx(A.ax + ux*d*f/PX), y: clampY(A.y + uy*d*f/PY) }, tm = Math.round((t0 + 0.4 + d*f/5.4)*10)/10, tEnd = Math.round((tm + d*(1 - f)/5.8 + 0.35)*10)/10;
      if (tEnd + 3 > until) return null;
      const opp = defenderNearAt(other(team), M.ax, M.y, toAbs(dir, M.ax, M.y), tm);
      if (!opp || sentOff.has(opp.id) || roleOf(opp)==='GK') return null;
      illus(EV.TAKE_ON, tm, { teamId: team, playerId: carrier.id, defenderId: opp.id, at: toAbs(dir, M.ax, M.y), from: toAbs(dir, A.ax, A.y), jockeyFrom: Math.max(lastArrival + 0.3, tm - 2.6), outcome: 'beat', side: rq() < 0.5? 1 : -1, psg: 'takeon', text: carrier.name + ' takes on ' + opp.name + ' and goes past him!' });
      bAx = clampAx(M.ax + ux*d*(1 - f)/PX); bY = clampY(M.y + uy*d*(1 - f)/PY); PSG.takeon++;
      return { t: tEnd, wide };
    };
    // 2. A throw-in in the last third worked into a cross or a shot. The throw has been taken short (the ball is with the man it was
    // thrown to, at `arr`): he gives it back to the thrower, who crosses; or turns and goes down the line himself; or lays it
    // inside to a man at the edge of the area.
    const workThrow = (team, dir, arr, until, ev) => {
      const rq = qrng('wt', arr), thrower = byId[ev.playerId] || null, got = carrier, x = rq(); let s = arr + 1.0;
      const sight = shootPlan(team) > 0, backP = sight? 0.28 : 0.4, crossP = sight? 0.5 : 0.72;   // (a side that shoots on sight works it inside for a shot from the edge more often, and crosses less)
      psgQuiet = true; psgNot = thrower;
      try {
        if (x < backP && thrower && got && thrower.id!==got.id && !sentOff.has(thrower.id)){
          const tgt = { pl: thrower, ax: clampAx(bAx - 0.025 + 0.04*rq()), y: bY < 0.5? 0.07 + 0.04*rq() : 0.93 - 0.04*rq() };
          passFrom(team, dir, tgt, Math.round(s*10)/10, 0.8 + 0.3*rq(), { text: got.name + ' gives it back to ' + thrower.name + '...' }, true);
          psgNot = got;   // (the thrower crosses it; it is not for the man who has just given it back to him out by the touchline)
          return chance(team, dir, lastArrival + CONTROL_BEAT + 0.3, until, bAx < 0.78? 'crossnow' : 'cross'); }   // (from deep he crosses it early, from where he is)
        if (x < crossP) return chance(team, dir, s + 1.2, until, bAx < 0.74? 'crossnow' : 'cross');
        const wAx = 0.79 + 0.04*rq(), wY = clampY(0.5 + (bY < 0.5? -1 : 1)*(0.05 + 0.1*rq()));
        let ins = null, bd = Infinity; for (const pl of onPitch(team)){ if (roleOf(pl)==='GK' || sentOff.has(pl.id) || (got && pl.id===got.id) || (thrower && pl.id===thrower.id)) continue; const st = standing(pl, wAx, wY), d = Math.hypot((st.x - wAx)*PX, (st.y - wY)*PY) + (canShoot(pl)? 0 : 9); if (d < bd){ bd = d; ins = { pl, st }; } }   // (a man with a shot left in the record, when one is at hand)
        if (!ins) return chance(team, dir, s + 1.2, until, 'crossnow');
        const tgt = { pl: ins.pl, ax: clampAx(Math.max(0.74, Math.min(0.84, ins.st.x))), y: clampY(ins.st.y) };
        passFrom(team, dir, tgt, Math.round((s + 0.3)*10)/10, 1.1 + 0.3*rq(), { text: (got? got.name : 'The ball') + ' comes inside to ' + tgt.pl.name + '...' }, true);
        return chance(team, dir, lastArrival + (rq() < 0.5? 0.12 : CONTROL_BEAT), until, 'edge');
      } finally { psgQuiet = false; psgNot = null; }
    };
    // 1. A free kick from wide or deep, delivered into the penalty area. The foul has been given where the ball is (`foul` is its
    // event; the scene reads `fkd` from it: who takes it, where, and when); the kick is a cross from there, and what comes of it is
    // what comes of a cross: a header or a volley at goal, a defender's header away (or behind), the keeper's claim.
    const fkReach = () => bAx >= 0.58 && bAx <= 0.86 && !(bAx > 0.74 && Math.abs(bY - 0.5) < 0.17) && !(bAx > 1 - 16.5/PX - 0.02 && Math.abs(bY - 0.5) < 20.16/PY + 0.02);   // within reach of the box; not straight in front of goal (the record's direct free kicks are those), nor in the area
    const deliverFreeKick = (team, dir, foul, kickAt, until) => {
      let taker = null, bd = Infinity;
      for (const pl of onPitch(team)){ const role = roleOf(pl); if (role==='GK' || sentOff.has(pl.id)) continue; const st = standing(pl, bAx, bY);
        const d = Math.hypot((st.x - bAx)*PX, (st.y - bY)*PY) + (role==='FWD'? 30 : (role==='DEF' && Math.abs(anchors[pl.id].y - 0.5) < 0.2)? 14 : 0); if (d < bd){ bd = d; taker = pl; } }   // (not one of the side's targets in the box: a midfielder or a full-back, by where he stands)
      if (!taker) return null;
      carrier = taker; restartHeld = null; foul.fkd = { takerId: taker.id, teamId: team, spot: toAbs(dir, bAx, bY), kickAt }; foul.psg = 'freekick'; PSG.freekick++;
      psgQuiet = true; const out = chance(team, dir, kickAt, until, 'fkd'); psgQuiet = false; return out;
    };
    // one possession spell from `from`, finishing no later than `until`. If `goal` is given the
    // spell is scripted to end with that goal exactly at `until`. Returns the second it finished.
    function spell(from, until, goal){
      // a goal played to its passport: its build-up and finish draw the numbers they drew in the first pass
      const pass = goal && passports? passports[goal.s.eventId] : null;
      const resume = pass? rnd.state() : null; if (pass) rnd.restore(pass.rng);
      if (goal && log) log[goal.s.eventId] = { rng: rnd.state(), from, brk: !!goal.brk };
      let second = from;
      if (second - lastKickOff < 1.5 && second >= lastKickOff && until - lastKickOff > 4) second = kickOffTap();   // the kick-off is tapped to the partner first
      const team = poss; const dir = attackDir(p, team, second);
      if (!carrier) carrier = nearest(team, bAx, bY, bAx, bY, null, true);
      const fromCorner = cornerPending; cornerPending = false;
      const scorer = goal && goal.s.playerId? p.players.find(x=>x.id===goal.s.playerId) : null;
      const goalDrawn = goal? pickWeighted(rnd, goalKinds(scorer, until - from, team)) : null;
      const brk = !!(QP && goal && goal.brk);   // (Stage Q, Q-b2, passage 5: this goal is scored on the break)
      const brkKind = brk? (() => { const x = qrng('gk', until)(); return x < 0.6? 'through' : x < 0.85? 'solo' : 'long'; })() : null;
      const goalKind = pass && pass.pre? pass.pre : brk? brkKind : goalDrawn;
      if (goal && log) log[goal.s.eventId].pre = goalKind;
      // the lean: this side's plan with the ball, the other side's without it, and this side's possession (none in a goal's build-up)
      const L = (TAC && !goal)? { own: planOf(team), opp: planOf(other(team)), share: shareOf(team) } : null;
      // (Stage Q, Q-b2, passage 1: a goal headed or volleyed in from a cross may come from a free kick delivered instead: the passes stop sooner, for the foul and the wait)
      const fkGoal = !!(QP && goal && !brk && (goalKind==='crossHeader' || goalKind==='crossVolley') && (pass? pass.psg==='freekick' : (until - from >= 20 && qrng('gf', until)() < QB2_STYLE.GOAL_FK)));   // (in a leaning match: as it was in the plain one)
      if (goal) goal.fkAsWas = !!(pass && fkGoal);
      if (goal) goal.fkWant = fkGoal;
      const passUntil = goal? until - GOAL_RESERVE[goalKind] - (fkGoal? 6 : 0) : until;        // the build-up passes stop in time for the finish
      // leaning: the passes the side's style wants, and the time its possession gives the spell. A pass is never played sooner
      // after the last than it is with no lean (STEP[0], four seconds: the men need that long to get to where the next ball
      // goes), so a spell short of time plays fewer passes rather than quicker ones
      const lean = (L && !fromCorner)? { want: Math.max(1, Math.min(STYLE.PASS_MAX, Math.floor(STYLE.PASS_BASE[L.own.p+1] - STYLE.PASS_PRESS*L.opp.r + rnd()*3))), time: r(4,8)/6*STYLE.SPELL*STYLE.SPELL_K[L.own.p+1]*STYLE.PACE[L.own.p+1]*STYLE.PACE[L.opp.p+1]*2*L.share } : null;
      const passes = fromCorner? 0 : goal? Math.max(1, Math.min(4, Math.floor((passUntil - from)/4))) : lean? Math.max(1, Math.min(lean.want, Math.floor(lean.time/STYLE.STEP[0]))) : ri(2,4);
      // a spell lasts as long as the side's possession says, however many passes its style makes of it
      const step = goal? Math.max(3.5, (passUntil - from - 1)/passes) : lean? Math.max(STYLE.STEP[0], Math.min(STYLE.STEP[1], lean.time/passes)) : r(4,8);
      const dribble = small => { const k = small? 0.3 : 1; bAx = clampAx(bAx + r(0.01,0.05)*k); bY = clampY(bY + r(-0.06,0.06)*k); };
      const passTo = (target, s, dur) => passFrom(team, dir, target, s, dur);
      const receiver = (wantAx, wantY, mustBe) => receiverFor(team, wantAx, wantY, mustBe, !!goal);   // a scripted build-up goes forward
      // how far up the pitch this spell wants to get: a chance needs the final third; most spells do not get there
      const remainingSpells = Math.max(1, (end - second)/26);
      const pShot = shotsSoFar >= shotsTarget + 2? 0 : Math.max(0.005, Math.min(0.7, (shotsTarget - shotsSoFar)/remainingSpells));   // two over the budget and the match has had its shots
      const wantsChance = goal? true : fromCorner? true : rnd() < pShot;
      if (brk){
        // carried out of where it was won; a ball forward early (two when it was won deep and there is the time), each man running on with it
        const rq = qrng('gp', until), lim = until - 6.2; let s = lim - second >= 3.4? carryTo(clampAx(bAx + (6 + 5*rq())/PX), clampY(bY + (rq() - 0.5)*0.06), second + 0.2, Math.min(second + 1.9, lim - 2.6)) : second;   // (no time for it, in a leaning match that reached here late: straight to the finish)
        const balls = (lim - s > 5.6 && bAx < 0.6)? 2 : 1;
        for (let i = 0; i < balls && s + 2.4 <= lim; i++){
          const wantAx = clampAx(Math.min(0.76, bAx + (0.74 - bAx)/(balls - i))), wantY = clampY(bY + (0.5 - bY)*0.4 + (rq() - 0.5)*0.3), tgt = receiver(wantAx, wantY, null);
          const dist = Math.hypot((tgt.ax - bAx)*PX, (tgt.y - bY)*PY), dur = Math.max(1.0, Math.min(2.0, Math.min(dist/15, lim - s - 0.3)));
          passFrom(team, dir, tgt, Math.round(s*10)/10, dur, { counter: true }, true); s = lastArrival + 1.0;
          if (bAx < 0.78 && s + 0.6 < lim + 2.2) s = carryTo(clampAx(Math.min(0.8, bAx + Math.min(13, 4.8*Math.max(0.5, lim + 2.0 - s))/PX)), clampY(bY + (0.5 - bY)*0.15), s, lim + 2.2);
        }
        second = Math.max(second, lim);
      } else
      for (let i=0;i<passes && second+step<passUntil-(goal? 0.5 : 3);i++){
        dribble(i===0);
        const fw = L? (wantsChance? STYLE.FWD_CHANCE : STYLE.FWD)[L.own.p+1] : null;
        const wantAx = goal? Math.min(fkGoal? 0.78 : 0.86, bAx + ((fkGoal? 0.78 : 0.86)-bAx)/(passes-i)) : L? clampAx(bAx + r(fw[0], fw[1])*(wantsChance? 1 : STYLE.PRESS_FWD[L.opp.r+1])) : wantsChance? clampAx(bAx + r(0.08, 0.2)) : clampAx(bAx + r(-0.04, 0.14));
        const wantY = L? clampY(bY + r(-STYLE.WIDTH[L.own.p+1], STYLE.WIDTH[L.own.p+1])) : clampY(bY + r(-0.3,0.3));
        const dur = Math.min(2.2, Math.max(0.8, step*0.4));
        const last = i===passes-1 || second+2*step>=passUntil-(goal? 0.5 : 3);
        const tgt = receiver(wantAx, wantY, (goal && last && scorer && (!carrier || carrier.id!==scorer.id))? scorer : null);
        passTo(tgt, second, (i > 0 || second - lastArrival < 12)? carryOn(team, dir, tgt, second, dur, L) : dur);   // (stage C1: a run with the ball first, sometimes)
        second = Math.max(second + step, lastArrival + CONTROL_BEAT);   // a first touch before the next pass
      }
      if (goal){ beginChance(); const s = scoreGoal(team, dir, second, until, goal, goalKind, pass); endChance();
        if (brk){ const g = events.filter(e => e.type===EV.GOAL && e.eventRef===goal.s.eventId).pop(); if (g){ g.psg = 'counter'; PSG.counter++; } }
        if (log){ const g = events.filter(e => e.type===EV.GOAL && e.eventRef===goal.s.eventId).pop(); log[goal.s.eventId].technique = g? g.technique : null; log[goal.s.eventId].kind = lastGoalKind; log[goal.s.eventId].psg = g? (g.psg || '') : ''; }   // (Stage Q, Q-b2: and the passage it came from, if any: a leaning match plays the goal the same way)
        if (pass) rnd.restore(resume);
        return s; }
      // a spell that began with a kick-off and has not yet played a pass cannot end at the centre spot the instant the
      // whistle goes: the kick-off is taken first, a short one
      if (second - lastKickOff < 1.5){ passTo(receiver(clampAx(bAx + r(0.02, 0.05)), clampY(bY + r(-0.1, 0.1))), second, 1.0); second = Math.max(second + 1.0, lastArrival) + CONTROL_BEAT; }
      // A goal kick placed and not yet taken is taken before anything else can happen to the ball. (A spell too short for
      // one of its ordinary passes used to leave the keeper standing over the dead ball, "carry" it a few metres and lose it
      // in the second it was placed.) He plays it short to a defender at the edge of his area, as an unhurried goal kick is.
      if (cure('B') && restartHeld && carrier && roleOf(carrier)==='GK'){
        const tgt = receiverFor(team, 0.2, clampY(0.5 + r(-0.28, 0.28)), null);
        passTo(tgt, Math.max(second, restartHeld.at + 1.0), 1.6); second = lastArrival + CONTROL_BEAT;
      }
      if (!fromCorner) dribble();
      const deep = bAx > 0.68;
      if ((wantsChance && deep && second + 9 <= until) || fromCorner){   // nine seconds: approach, shot and whatever comes back off the keeper
        beginChance();
        const si = L? L.own.s+1 : 1;
        const kind = fromCorner? 'corner' : L? (Math.abs(bY - 0.5) > 0.26? ((bAx < 0.8 && rnd() < STYLE.LONG_WIDE[si])? 'long' : rnd() < STYLE.CROSS[si]? 'cross' : 'cutback') : bAx < 0.76? (rnd() < STYLE.LONG[si]? 'long' : 'through') : ((bAx < STYLE.AREA && rnd() < STYLE.LONG_DEEP[si])? 'long' : 'through'))
          : Math.abs(bY - 0.5) > 0.26? (rnd() < 0.7? 'cross' : 'cutback') : bAx < 0.76? (rnd() < 0.5? 'long' : 'through') : 'through';
        chanceWork = !!(L && L.own.s < 0); chanceHere = !!L; chanceSight = !!(L && L.own.s > 0);
        // (Stage Q, Q-b2, passage 1: the man on the ball is brought down within reach of the box, and the free kick is delivered into it)
        if (QP && !fromCorner && carrier && roleOf(carrier)!=='GK' && fkReach() && second + 19 <= until && qrng('fo', second)() < QB2_STYLE.FK_OPEN){
          const fT = Math.round(second) + 1, at = toAbs(dir, bAx, bY), fouler = defenderNearAt(other(team), bAx, bY, at, fT), victim = carrier;
          if (fouler && !sentOff.has(fouler.id) && roleOf(fouler)!=='GK'){ const lines = [' brings down ', ' trips ', ' pulls back ', ' catches '], rq = qrng('fl', second);
            const fe = illus(EV.FOUL, fT, { teamId: other(team), playerId: fouler.id, victimId: victim.id, at, mild: true, text: fouler.name + lines[Math.floor(rq()*lines.length)] + victim.name + ': a free kick to ' + teamName(p, team) + ', within reach of the box.' });
            const s = deliverFreeKick(team, dir, fe, fT + 8.5 + Math.round(rq()*10)/10, until);
            if (s!==null){ chanceWork = false; chanceHere = false; chanceSight = false; endChance(); return s; } } }
        const s = chance(team, dir, second, until, kind);
        chanceWork = false; chanceHere = false; chanceSight = false; endChance(); return s;
      }
      // the spell dies in midfield: cut out, tackled, or hoofed clear
      const at = toAbs(dir, bAx, bY);
      const roll = rnd();
      const endAt = L? STYLE.END[L.opp.r+1] : null;   // how the spell dies leans on the press of the side without the ball
      if (roll < (L? endAt[0] : 0.4) && second + 4 <= until){
        const tgt = receiver(clampAx(bAx + r(0.06, 0.16)), clampY(bY + r(-0.25, 0.25)));
        const def = defenderNear(other(team), tgt.ax, tgt.y, null);
        const dur = r(1.0, 1.5);
        // stage C2b: a pass on the flank that is cut out may go out of play instead, for the other side's throw (taken short)
        if (C2ON && Math.abs(tgt.y - 0.5) > 0.3 && second + dur + 16 <= until){ const rc = c2rng('i', second);
          if (rc() < STYLE.OUT_INT){ const o = goOut(team, dir, EV.PASS, carrier, bAx, bY, clampAx(tgt.ax + 0.02), tgt.y < 0.5? -1 : 1, Math.ceil(second), dur);
            const th = takeThrow(other(team), o.outAt, o.outT, false, rc); const arr = throwShort(other(team), th.dir, th.release, rc); th.ev.outcome = 'short'; return arr + CONTROL_BEAT; } }
        const ie = illus(EV.INTERCEPTION, Math.ceil(second + dur), { teamId: team, playerId: carrier? carrier.id : null, toPlayerId: def? def.id : null, from: at, to: toAbs(dir, tgt.ax - 0.02, tgt.y), duration: dur, text: rnd() < 0.5 && def? def.name+' cuts it out.' : null });
        turnoverTo(tgt.ax - 0.02, tgt.y, def); { const br = breakOut(ie.matchSecond, until, ie, 'int'); if (br!==null) return br; } return Math.ceil(second + dur) + CONTROL_BEAT;
      }
      if (roll < (L? endAt[1] : 0.75)){
        // stage C1: in some of these he has run at his man first, and the tackle ends it
        const le = events[events.length - 1];
        if (C1ON && carrier && roleOf(carrier)!=='GK' && lastArrival > second - 12 && second - lastArrival > 1.6 && le && le.type===EV.PASS && le.toPlayerId===carrier.id && le.matchSecond===lastArrival){ const rc = c1rng('t', second), ps = L? L.own.p+1 : 1;
          if (rc() < STYLE.TACKLED[ps] && bAx < 0.79){ const d = Math.min(4 + 5*rc(), (second - lastArrival - 0.6)*3.6, (0.84 - bAx)*DIM.L), A = { ax: bAx, y: bY }; bAx = clampAx(bAx + d/DIM.L); bY = clampY(bY + (rc() - 0.5)*3/DIM.W);
            const at2 = toAbs(dir, bAx, bY), opp2 = defenderNearAt(other(team), bAx, bY, at2, Math.round(second));
            if (opp2 && !sentOff.has(opp2.id)){ illus(EV.TAKE_ON, Math.round(second), { teamId: team, playerId: carrier.id, defenderId: opp2.id, at: at2, from: toAbs(dir, A.ax, A.y), jockeyFrom: Math.max(lastArrival + 0.3, Math.round(second) - 1.8), outcome: 'tackled', side: rc() < 0.5? 1 : -1, text: null });
              const te = illus(EV.TACKLE, Math.round(second), { teamId: other(team), playerId: opp2.id, at: at2, slide: rnd() < 0.25, text: rnd() < 0.5? (opp2.name+' wins it back.') : null });
              turnoverTo(bAx, bY, opp2); { const br = te.slide? null : breakOut(te.matchSecond, until, te, 'tackle'); if (br!==null) return br; } return second + 3; }
            bAx = A.ax; bY = A.y; } }
        const opp = defenderNearAt(other(team), bAx, bY, at, Math.round(second));
        // (Stage Q, Q-b2, passage 2: on the flank in the last third the tackle sometimes puts the ball out, and the throw is the attacking side's)
        if (QP && C2ON && opp && bAx >= 0.66 && bAx <= 0.9 && Math.abs(bY - 0.5) > 0.3 && Math.round(second) + 27 <= until){ const rq = qrng('tt', second);
          if (rq() < QB2_STYLE.THROW_TACKLE && rq() < Math.min(0.9, appetiteNow(second)*QB2_STYLE.THROW)){ const side = bY < 0.5? -1 : 1, d0 = attackDir(p, other(team), second);
            const o = goOut(other(team), d0, EV.CLEARANCE, opp, 1 - bAx, bY, 1 - clampAx(bAx + 0.01 + 0.03*rq()), side, Math.round(second), 0.8); events[events.length - 1].say = opp.name + ' gets a foot in, and it runs out for a throw.';
            beginChance(); const th = takeThrow(team, o.outAt, o.outT, false, rq), arr = throwShort(team, th.dir, th.release, rq); th.ev.outcome = 'short'; th.ev.psg = 'throwin'; th.ev.inChance = true; PSG.throwin++;
            const out = workThrow(team, th.dir, arr, until, th.ev); endChance(); return out; } }
        const te = illus(EV.TACKLE, Math.round(second), { teamId: other(team), playerId: opp? opp.id : null, at, slide: rnd() < 0.25, text: opp && rnd() < 0.5? (opp.name+' wins it back.') : null });
        turnoverTo(bAx, bY, opp); { const br = te.slide? null : breakOut(te.matchSecond, until, te, 'tackle'); if (br!==null) return br; } return second + 3;
      }
      const opp = defenderNearAt(other(team), bAx, bY, at, Math.round(second) + 1 - 1.2);
      const away = { ax: clampAx(bAx - r(0.15, 0.3)), y: clampY(bY + r(-0.3, 0.3)) };
      if (C2ON && STYLE.c2fix!==false && away.ax < 0.1) away.ax = 0.1;   // (stage C2c: a clearance from midfield lands short of the other side's goal line, not on it: it was found landing on the byline, where the man it reached was then drawn shooting from the line itself)
      // stage C2b: a clearance towards the flank may go out of play instead, for a throw to the side that had the ball: short, or in
      // the last third often long into the box, where the defence heads it clear
      if (C2ON && Math.abs(away.y - 0.5) > 0.2 && Math.round(second) + 1 + 21 <= until){ const rc = c2rng('c', second);
        if (rc() < STYLE.OUT_CLR){ const side = away.y < 0.5? -1 : 1, lineAx = clampAx(bAx - 0.04 - 0.06*rc());
          const o = goOut(other(team), attackDir(p, other(team), second), EV.CLEARANCE, opp, 1 - bAx, bY, 1 - lineAx, side, Math.round(second), 1.0);
          const long = lineAx >= 0.66 && rc() < STYLE.LONG_THROW && longThrows < STYLE.LONG_MAX; if (long) longThrows++;
          // (Stage Q, Q-b2, passage 2: an ordinary throw in the last third, worked into a cross or a shot)
          const worked = QP && !long && lineAx >= 0.62 && Math.round(second) + 1 + 26 <= until && qrng('tw', second)() < Math.min(0.9, appetiteNow(second)*QB2_STYLE.THROW);
          if (long || worked) beginChance();   // (a long throw into the box is an attacking moment the programme may show, from the ball going out; it has no shot)
          const th = takeThrow(team, o.outAt, o.outT, long, rc);
          if (long){ const lt = throwLongCleared(team, th.dir, th.release, until, rc); th.ev.outcome = lt.outcome; endChance(); return lt.t; }
          const arr = throwShort(team, th.dir, th.release, rc); th.ev.outcome = 'short';
          if (worked){ th.ev.psg = 'throwin'; th.ev.inChance = true; PSG.throwin++; const out = workThrow(team, th.dir, arr, until, th.ev); endChance(); return out; }
          return arr + CONTROL_BEAT; } }
      let col = collectorFor(team, away, opp);
      // (Stage Q, Q-b2: by a man who can be there: one an event put fifty metres away four seconds ago was named, by his place in the shape, and drawn kicking it from 0.85 m off)
      if (QB2 && col){ const abs = toAbs(dir, away.ax, away.y), at2 = Math.round(second) + 1; if (!reachable(col, abs, at2)){ const list = onPitch(other(team)).filter(pl => pl.id!==(opp? opp.id : null) && roleOf(pl)!=='GK').map(pl => { const st = standing(pl, 1 - away.ax, away.y); return { pl, d: Math.hypot(st.x - (1 - away.ax), st.y - away.y) }; }).sort((a, b) => a.d - b.d), ok = list.find(o => reachable(o.pl, abs, at2)); if (ok) col = ok.pl; } }
      illus(EV.CLEARANCE, Math.round(second) + 1, { teamId: other(team), playerId: opp? opp.id : null, toPlayerId: col? col.id : null, from: at, to: toAbs(dir, away.ax, away.y), duration: 1.2, technique: 'kick', text: null });
      turnoverTo(away.ax, away.y, col); return Math.round(second) + 1 + CONTROL_BEAT;
    }

    // ---- assemble ----
    if (PART===2){ t = R0; kickOff(R0, A, EV.SECOND_HALF);   // (the changes made at half-time: there when the teams come out)
      for (const c of SUB.changes) if (c.why==='half-time') official(EV.SUBSTITUTION, R0, { teamId: c.teamId, playerId: c.offId, onId: c.onId, minute: 46, why: 'half-time', until: R0, text: 'A change at half-time for ' + teamName(p, c.teamId) + ': ' + (byId[c.onId]? byId[c.onId].name : '') + ' on for ' + (byId[c.offId]? byId[c.offId].name : '') + '.' }); }
    else kickOff(0, H, EV.KICK_OFF);
    let ai = 0;
    // (Stage D, D-b, after John's review: a red card for a second booking is the second yellow card, then the red, so the card says so;
    // the record's card is unchanged, its second from the record's own list of cards)
    const secondYellow = c => !!(c && c.card==='red' && c.playerId && p.official.cards.some(x => x.card==='yellow' && x.playerId===c.playerId && x.minute <= c.minute && x.eventId!==c.eventId));
    const cardAt = (c, second) => {
      const sy = DBON && secondYellow(c);
      official(EV.CARD, second, Object.assign({ teamId: c.teamId, playerId: c.playerId, playerName: c.playerName, card: c.card, minute: c.minute, at: toAbs(attackDir(p, other(c.teamId), second), bAx, bY), text: c.playerName+' is '+(c.card==='red'? (sy? 'shown a second yellow card, and he\'s off!' : 'sent off!') : 'booked.') }, sy? { second: true } : {}));
      if (c.card==='red'){ official(EV.SENT_OFF, second+1, { teamId: c.teamId, playerId: c.playerId, text: teamName(p, c.teamId)+' are down to ten men.' }); if (c.playerId){ sentOff.add(c.playerId); if (carrier && carrier.id===c.playerId) carrier = null; } }
    };
    // Stage S, S-d: play stops for a minute's injuries and substitutions. The ball is held where it is (STOPPAGE); a man injured
    // goes down where he stands and is seen to (INJURY), and is helped off if he cannot go on; each change follows (SUBSTITUTION): the
    // man coming off walks to the bench, the substitute runs on to the place the record gives him. Play resumes with the side that
    // had the ball. Nothing here changes who scores, who is booked or how the match ends: it is the record's, at the record's minute.
    // ---- Stage D, D-a: an offside, or a goal disallowed, from the record ----
    // The law of 1990/91 (Law XI): a man is in an offside position when he is in his opponents' half, nearer their goal line than
    // the ball and the second-last of them (level is onside since 1990); he is penalised only when, at the moment the ball is played
    // by a team-mate, he is in that position and then takes part in play (here: he receives it, or goes on to put it in the net). So:
    // the ball is played (playedAt) with him beyond the line and beyond the ball; the linesman's flag goes up as he is involved
    // (flagAt); the referee's whistle (whistleAt); an indirect free kick to the other side from where he stood when the ball was
    // played (spot, restartAt). A goal disallowed for a foul on the goalkeeper: the referee's whistle as the ball goes in, and a free
    // kick to the goalkeeper. Neither is ever a GOAL or a shot: the score and the record's shots are not touched.
    const incident = (inc, from, at, ng) => {
      const team = poss, dir = attackDir(p, team, from), def = other(team), att = byId[inc.playerId], foul = ng && inc.reason==='foul';
      let s = from; const how = inc.how; const ID = inc.eventId; beginChance();
      const wide = how==='cross' || how==='corner', side = bY < 0.5? -1 : 1, gk = gkOf(def);
      // where the ball is played from (the attacking side's frame), and by whom
      const fromAx = how==='cross'? r(0.74, 0.82) : how==='long'? r(0.26, 0.38) : how==='freekick'? r(0.3, 0.42) : how==='flick'? r(0.26, 0.36) : clampAx(Math.max(0.46, Math.min(0.6, bAx + r(0.02, 0.1))));
      const fromY = how==='cross'? 0.5 + side*r(0.32, 0.4) : clampY(0.5 + r(-0.24, 0.24));
      let playedAt, fkr = null;
      if (how==='corner'){
        // a cross headed behind by a defender, and the corner swung in from the flag
        const tAx = r(0.88, 0.93), tY = clampY(0.5 + side*r(0.05, 0.16)), d1 = nearest(def, 1 - tAx, tY, 1 - tAx, tY, null, false), hz = headZ();
        if (!carrier || carrier.id===att.id) carrier = nearest(team, 0.76, 0.5 + side*0.36, 0.76, 0.5 + side*0.36, att, false);
        if (bAx < 0.7){ passFrom(team, dir, { pl: carrier.id===att.id? nearest(team, 0.76, 0.5 + side*0.36, 0.76, 0.5 + side*0.36, att, false) : nearest(team, 0.76, 0.5 + side*0.36, 0.76, 0.5 + side*0.36, null, false), ax: r(0.72, 0.8), y: clampY(0.5 + side*r(0.32, 0.4)) }, Math.round(s*10)/10, 1.6); s = lastArrival + 1.1; }
        const arr = crossTo(team, dir, { pl: d1, ax: tAx, y: tY }, Math.round(s*10)/10, 1.4, hz, { toTeamId: def, text: (carrier? carrier.name : teamName(p, team)) + ' crosses...' });
        const cy = cornerY(tY), cornerAt = Math.ceil(arr + 5.5);
        if (QB2){ const o = behindFrom(dir, toAbs(dir, tAx, tY), tY, qrng('ib', arr));   // (Stage Q, Q-b2, Q2)
          illus(EV.CLEARANCE, Math.round((arr + 0.1 + o.d)*10)/10, { teamId: def, playerId: d1? d1.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, 1, o.y), duration: o.d, technique: 'header', out: 'goal', say: (d1? d1.name : 'A defender') + ' heads it behind.' }); }
        else
        illus(EV.CLEARANCE, Math.round((arr + 1.1)*10)/10, { teamId: def, playerId: d1? d1.id : null, from: toAbs(dir, tAx, tY, hz), to: toAbs(dir, CORNER_AX, cy), duration: 1.0, technique: 'header', say: (d1? d1.name : 'A defender') + ' heads it behind.' });
        bAx = CORNER_AX; bY = cy; carrier = cornerTaker(team, cy, toAbs(dir, CORNER_AX, cy), arr + 1.1, cornerAt, att).pl || carrier;
        illus(EV.CORNER, cornerAt, Object.assign({ teamId: team, playerId: carrier? carrier.id : null, at: toAbs(dir, CORNER_AX, cy), text: 'Corner to ' + teamName(p, team) + '.' }, QB2? { behind: true } : {}));
        playedAt = cornerAt + 1.6;
      } else if (how==='freekick'){
        // a free kick in their own half (a foul in open play, nobody booked), knocked long
        const taker0 = nearest(team, fromAx, fromY, fromAx, fromY, att, false);
        if (!carrier || carrier.id!==taker0.id){ passFrom(team, dir, { pl: taker0, ax: fromAx, y: clampY(fromY) }, Math.round(s*10)/10, Math.min(2.0, Math.max(1.0, Math.hypot((fromAx - bAx)*PX, (fromY - bY)*PY)/14))); s = lastArrival + 0.8; }
        else s = Math.max(s, carryTo(fromAx, clampY(fromY), s, s + 4)) + 0.3;   // (he has it already: he runs on with it to where he is fouled)
        const fouler = defenderNear(def, bAx, bY, gk), F = Math.round(s*10)/10;
        illus(EV.FOUL, F, { teamId: def, playerId: fouler? fouler.id : null, victimId: taker0.id, at: toAbs(dir, bAx, bY), text: 'A free kick to ' + teamName(p, team) + '.' });
        fkr = { at: Math.round((F + 3.2)*10)/10, spot: toAbs(dir, bAx, bY), takerId: taker0.id };
        carrier = taker0; playedAt = Math.round((F + 5.0)*10)/10;
      } else {
        const passer = how==='long'? onPitch(team).filter(x => x.id!==att.id && roleOf(x)!=='GK').sort((a, b) => { const sa = standing(a, fromAx, fromY), sb = standing(b, fromAx, fromY); return Math.hypot(sa.x - fromAx, sa.y - fromY) - Math.hypot(sb.x - fromAx, sb.y - fromY); })[0] : nearest(team, fromAx, fromY, fromAx, fromY, att, false);
        // (a through ball or a long ball is usually played by a man who has just run on with it: he takes it a few metres short and carries it)
        const runIn = (how==='through' || how==='long')? r(0.05, 0.09) : 0;
        if (passer && (!carrier || carrier.id!==passer.id)){ passFrom(team, dir, { pl: passer, ax: clampAx(fromAx - runIn), y: clampY(fromY) }, Math.round(s*10)/10, Math.min(2.2, Math.max(1.0, Math.hypot((fromAx - runIn - bAx)*PX, (fromY - bY)*PY)/14))); s = lastArrival + 0.6; if (runIn) s = Math.max(s, carryTo(fromAx, clampY(fromY), s, s + 2.5)) + 0.5; else s += 0.5; }
        else if (passer){ s = Math.max(s, carryTo(fromAx, clampY(fromY), s, s + 3)); }
        playedAt = Math.round(Math.max(s + 0.4, Math.min(at, s + 2.4))*10)/10;
      }
      // the line: the second-last defender's depth (the attacking side's frame) as the ball is played; he is clearly beyond it
      const L = foul? r(0.9, 0.93) : how==='cross'? r(0.84, 0.88) : how==='flick'? r(0.66, 0.74) : (how==='long' || how==='freekick')? r(0.64, 0.74) : clampAx(Math.max(0.62, Math.min(0.8, fromAx + r(0.14, 0.2))));
      const beyond = r(1.4, 3.2)/PX, st0 = standing(att, bAx, bY);
      // he is caught in his own channel (a cross is met nearer the middle), and the ball is played once he has had time to get there
      const aAx = foul? r(0.935, 0.955) : Math.min(0.95, L + beyond), aY = foul? clampY(0.5 + side*r(0.0, 0.06)) : wide? Math.max(0.32, Math.min(0.68, st0.y + r(-0.06, 0.06))) : Math.max(0.12, Math.min(0.88, st0.y + r(-0.08, 0.08)));
      const need = Math.hypot((aAx - st0.x)*PX, (aY - st0.y)*PY)/5.5;
      let runFrom = Math.round((playedAt - Math.max(6.5, need + 0.8))*10)/10;
      if (how!=='corner' && how!=='freekick' && playedAt - from < need + 0.8){ playedAt = Math.round((from + need + 0.8)*10)/10; runFrom = from; }
      const offence = foul? null : { line: toAbs(dir, L, 0.5).x, at: toAbs(dir, aAx, aY), trap: !!inc.trap };
      let recvAx, recvY, arrive, fin, passerId = carrier? carrier.id : null;
      if (how==='cross' || how==='corner'){
        recvAx = Math.min(0.955, aAx + (foul? 0 : r(0.0, 0.015))); recvY = aY; const dur = how==='corner'? 1.9 : 1.6, z = headZ();
        crossTo(team, dir, { pl: att, ax: recvAx, y: recvY }, playedAt, dur, z, { offside: offence? ID : undefined, text: (carrier? carrier.name : 'The cross') + (how==='corner'? ' swings the corner in.' : ' crosses.') });
        arrive = lastArrival; carrier = att; fin = { technique: 'header', z, dur: 0.6 };
        playedAt = Math.round((arrive - dur)*10)/10;     // (crossTo lands on the whole second: the ball was played dur before it)
      } else if (how==='flick'){
        // a long ball flicked on by a team-mate's head: the flick is the moment the ball is played to him
        const mate = onPitch(team).filter(x => x.id!==att.id && (!carrier || x.id!==carrier.id) && roleOf(x)!=='GK').sort((a, b) => { const sa = standing(a, L - 0.02, aY), sb = standing(b, L - 0.02, aY); return Math.hypot(sa.x - L, sa.y - aY) - Math.hypot(sb.x - L, sb.y - aY); })[0] || nearest(team, L - 0.02, aY, L - 0.02, aY, att, false), hz = headZ();   // (a team-mate: not the man who hits it long)
        const fl = crossTo(team, dir, { pl: mate, ax: clampAx(L - r(0.01, 0.03)), y: clampY(aY + r(-0.06, 0.06)) }, Math.round((playedAt - 2.0)*10)/10, 2.0, hz, { text: (carrier? carrier.name : 'A long ball') + ' knocks it long.' });
        carrier = mate; passerId = mate.id; playedAt = fl; recvAx = Math.min(0.95, aAx + r(0.04, 0.08)); recvY = clampY(aY + r(-0.05, 0.05));
        passFrom(team, dir, { pl: att, ax: recvAx, y: recvY }, fl, 0.9, { technique: 'header', from: toAbs(dir, bAx, bY, hz), offside: offence? ID : undefined, text: mate.name + ' flicks it on for ' + att.name + '...' }, true);
        arrive = lastArrival; fin = { technique: 'first-time', z: 0, dur: 0.9 };
      } else {
        recvAx = Math.min(0.95, aAx + (how==='through'? r(0.06, 0.11) : r(0.04, 0.08))); recvY = clampY(aY + r(-0.05, 0.05));
        const dur = how==='through'? r(1.2, 1.6) : r(1.8, 2.2);
        passFrom(team, dir, { pl: att, ax: recvAx, y: recvY }, playedAt, dur, { offside: offence? ID : undefined, text: (carrier? carrier.name : 'A pass') + (how==='through'? ' plays it through for ' : ' hits it long for ') + att.name + '...' }, true);
        arrive = lastArrival; fin = { technique: 'first-time', z: 0, dur: 0.9 };
      }
      const recv = toAbs(dir, recvAx, recvY), recv0 = () => recv;
      const flagAt = Math.round((arrive + (ng? 0.2 : 0.35))*10)/10;           // as he takes part in play: the offence
      let whistleAt, spot, taker, restartAt;
      if (ng){
        // the ball into the net (never a GOAL: the score is not touched)
        const strike = foul? arrive : Math.round((arrive + 0.5)*10)/10, intoNet = Math.round((strike + fin.dur)*10)/10;
        const to = toAbs(dir, 1, 0.5 + r(-0.05, 0.05), r(0.08, 0.45));
        whistleAt = Math.round((intoNet + (foul? 0.3 : 0.6))*10)/10;
        spot = foul? toAbs(dir, 1 - 5.5/PX, 0.5 + side*r(0.04, 0.1)) : offence.at; taker = gk;
        restartAt = Math.round((whistleAt + 13 + r(0, 2))*10)/10;
        // (a cure under D-b's switch: the goalkeeper carries the ball out at a jog, from some 4.6 s after the whistle; a free kick far out,
        // for a man caught offside from a flick-on, gives him the time to get there before he puts it down)
        if (DBON && taker){ const far = Math.hypot((spot.x - to.x)*PX, (spot.y - to.y)*PY); restartAt = Math.max(restartAt, Math.round((whistleAt + 4.6 + far/3.0 + 2.4)*10)/10); }
        // Stage D, D-b: the record's goal disallowed for offside, given after the referee asks his linesman (whose flag is up): the
        // decision, and everything after it, the time of the consultation later
        const cons = (DBON && !foul)? consultInc[inc.eventId] : null; let decideAt = null;
        if (cons){ decideAt = consultAt('nogoal', whistleAt + 0.9, recv0(), cons, 'The linesman\'s flag is up, and the referee goes over to him...', team); restartAt = Math.round((restartAt + decideAt - whistleAt)*10)/10; }
        official(EV.NO_GOAL, decideAt || whistleAt, { decideAt, intoNet, teamId: team, playerId: att.id, minute: inc.minute, reason: inc.reason, how, trap: !!inc.trap, keeperId: inc.keeperId || (gk? gk.id : null), recordId: ID,
          from: toAbs(dir, recvAx, recvY, fin.z || undefined), to, duration: fin.dur, technique: fin.technique, strikeAt: strike, playedAt, runFrom, arriveAt: arrive, recv, flagAt: foul? null : flagAt, whistleAt, restartAt, spot, takerId: taker? taker.id : null,
          line: offence? offence.line : null, stood: offence? offence.at : null, passerId,
          text: foul? att.name + ' puts it in... but the referee has blown for a foul on the goalkeeper. No goal.' : (QB2 && !cons)? 'No goal! ' + att.name + ' was offside when the ball was played: the flag was up before he put it in.' : att.name + ' puts it in the net... but the linesman\'s flag is up! No goal: offside.' });
        bAx = 1; bY = 0.5;
      } else {
        whistleAt = Math.round((flagAt + 0.8)*10)/10; spot = offence.at; taker = (gk && aAx > 0.84)? gk : (defenderNear(def, aAx, aY, gk) || gk);
        restartAt = Math.round((whistleAt + 6 + r(0, 1.5))*10)/10;
        official(EV.OFFSIDE, whistleAt, { teamId: team, playerId: att.id, minute: inc.minute, how, trap: !!inc.trap, recordId: ID, passerId, playedAt, runFrom, arriveAt: arrive, recv, flagAt, whistleAt, restartAt, line: offence.line, stood: offence.at, spot, takerId: taker? taker.id : null, fk: fkr,
          text: (inc.trap? 'The line steps up! ' : '') + 'The flag is up: ' + att.name + ' is offside. Free kick to ' + teamName(p, def) + '.' });
      }
      endChance();
      // the free kick: the other side, from where he stood when the ball was played (an indirect free kick)
      poss = def; const sp = dir===1? 1 - spot.x : spot.x; bAx = clampAx(sp); bY = spot.y; carrier = taker; restartHeld = null; lastArrival = restartAt;
      // taken from the spot: a pass to a team-mate a little way off (an indirect free kick)
      if (taker){ const want = { ax: clampAx(bAx + r(0.06, 0.16)), y: clampY(bY + r(-0.2, 0.2)) }, rc = receiverFor(def, want.ax, want.y, null);
        passFrom(def, attackDir(p, def, restartAt), rc, Math.round((restartAt + 0.3)*10)/10, Math.max(1.0, Math.min(2.0, Math.hypot((rc.ax - bAx)*PX, (rc.y - bY)*PY)/12)), { text: null }, true); return lastArrival + 0.4; }
      return restartAt + 0.2; };
    // ---- Stage D, D-b: the referee asks his linesman ----
    // From `from` the referee goes at a run to the linesman of the half where it happened (the diagonal system: x > 0.5 the linesman
    // on the touchline y = 0, x < 0.5 the one on y = 1); they meet level with the place (the linesman a step outside his line, the
    // referee a step inside it), a word of some three seconds, and the decision at decideAt. A consultation only ever ends at the
    // record's own decision. teamId: the side whose players go after the referee (the side that wants the decision).
    let lastConsult = null;
    const consultAt = (subject, from, place, d, text, teamId, refFrom, by) => {   // (refFrom: where the referee is likely to be, when far from the place: he follows the ball; by: the decision wanted no sooner than this, the referee first dealing with the players round him)
      const j = place.x > 0.5? 0 : 1, ly = j===0? 0 : 1, mx = j===0? Math.max(0.53, Math.min(0.97, place.x)) : Math.max(0.03, Math.min(0.47, place.x));
      const toMeet = q => Math.hypot((q.x - mx)*PX, (q.y - (ly? 0.975 : 0.025))*PY), far = Math.max(toMeet(place), refFrom? toMeet(refFrom) : 0), travel = refFrom? Math.max(2.4, Math.min(9.6, far/6.8 + 1.0)) : Math.max(2.4, Math.min(7.6, far/5.2 + 0.8));
      if (by) from = Math.max(from, by - 3.2 - travel);
      const f0 = Math.round(from*10)/10, talkAt = Math.round((f0 + travel)*10)/10, decideAt = Math.round((talkAt + 3.2)*10)/10;
      lastConsult = official(EV.CONSULT, f0, { subject, teamId, playerId: d.playerId, otherId: d.otherId || null, minute: d.minute, recordId: d.eventId, startAt: f0, talkAt, decideAt, meet: { x: mx, y: ly }, line: j, where: place, text });
      return decideAt; };
    // A penalty appeal turned down (the record's): the side has the ball and plays it into the area for the man who goes down under
    // the challenge of the man the record names; he and his team-mates appeal. Not asked about: the referee waves play on and the
    // defender clears. Asked about: the defender plays it back to his goalkeeper, who holds it while the referee goes to his
    // linesman; no penalty, and the goalkeeper sends it long. Never a penalty, a card or a shot.
    const stageAppeal = stop => {
      const d = stop.a.dr, team = d.teamId, def = other(team), att = byId[d.playerId], tk = byId[d.otherId];
      if (!att || !tk || sentOff.has(att.id) || offNow.has(att.id) || sentOff.has(tk.id) || offNow.has(tk.id)) return null;
      while (stop.second - t > 20) t = spell(t, stop.second - 12, null);
      kickOffFirst();
      if (cornerPending && carrier){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.86, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }
      if (poss!==team) t = winBack(team, t);
      if (!carrier || carrier.teamId!==poss || sentOff.has(carrier.id) || offNow.has(carrier.id)) carrier = nearest(poss, bAx, bY, bAx, bY, null, false);
      if (carrier && carrier.id===att.id){ const d0 = attackDir(p, poss, t), mate = nearest(poss, bAx, clampY(bY + (bY < 0.5? 0.15 : -0.15)), bAx, bY, att, false); passFrom(poss, d0, { pl: mate, ax: clampAx(bAx - 0.02), y: clampY(bY + (bY < 0.5? 0.15 : -0.15)) }, Math.round(t*10)/10, 1.2); t = lastArrival + 1.0; }
      const dir = attackDir(p, team, t), side = bY < 0.5? -1 : 1, ax = r(0.865, 0.915), y = clampY(0.5 + side*r(0.02, 0.15));
      beginChance();
      const far = () => Math.hypot((ax - bAx)*PX, (y - bY)*PY);
      if (far() > 32 && stop.second - t > 6){ const mid = receiverFor(team, clampAx(Math.min(0.78, (bAx + ax)/2)), clampY((bY + y)/2), null);
        if (mid.pl.id!==att.id && (!carrier || mid.pl.id!==carrier.id)) t = passFrom(team, dir, mid, Math.round(t*10)/10, Math.max(1.0, Math.min(2.2, Math.hypot((mid.ax - bAx)*PX, (mid.y - bY)*PY)/15))) + 0.9; }
      const dur = Math.max(0.9, Math.min(2.2, far()/15));
      passFrom(team, dir, { pl: att, ax, y }, Math.round(Math.max(t, stop.second - 1.4 - dur)*10)/10, dur, { text: (carrier? carrier.name : 'The ball') + ' plays it into the area for ' + att.name + '...' }, true);
      const fallAt = Math.round((lastArrival + 0.5)*10)/10, at = toAbs(dir, ax, y);
      official(EV.APPEAL, fallAt, { teamId: team, playerId: att.id, defenderId: tk.id, minute: d.minute, recordId: d.eventId, at, consulted: !!d.consulted, fallAt,
        text: att.name + ' goes down under ' + tk.name + '\'s challenge! ' + teamName(p, team) + ' want a penalty' + (d.consulted? '...' : ', but the referee waves play on.') });
      illus(EV.TACKLE, fallAt, { teamId: def, playerId: tk.id, at, appeal: true, text: null });   // (the defender comes away with it)
      poss = def; bAx = 1 - ax; bY = y; carrier = tk; restartHeld = null; cornerPending = false; t = fallAt + 0.8;
      const dd = attackDir(p, def, t);
      if (!d.consulted){
        official(EV.DECISION, Math.round((fallAt + 0.7)*10)/10, { subject: 'appeal', decision: 'playon', teamId: team, playerId: att.id, recordId: d.eventId, consulted: false, text: null });
        const rc = receiverFor(def, clampAx(r(0.3, 0.45)), clampY(0.5 + r(-0.3, 0.3)), null);
        t = passFrom(def, dd, rc, Math.round((fallAt + 1.5)*10)/10, Math.max(1.4, Math.min(2.4, Math.hypot((rc.ax - bAx)*PX, (rc.y - bY)*PY)/16)), { technique: 'kick', text: tk.name + ' clears it.' }) + 0.6;
        endChance(); return t; }
      const gk = gkOf(def);
      passFrom(def, dd, { pl: gk, ax: 0.045, y: clampY(0.5 + r(-0.04, 0.04)) }, Math.round((fallAt + 1.0)*10)/10, 1.0, { text: null }, true);
      const decideAt = consultAt('appeal', fallAt + 2.6, at, d, 'The players surround the referee, and he goes over to ask his linesman...', team);
      official(EV.DECISION, decideAt, { subject: 'appeal', decision: 'playon', teamId: team, playerId: att.id, recordId: d.eventId, consulted: true, text: 'The linesman saw nothing wrong. No penalty: play on.' });
      endChance();
      const rc = receiverFor(def, clampAx(r(0.38, 0.52)), clampY(0.5 + r(-0.3, 0.3)), null);
      return passFrom(def, dd, rc, Math.round((decideAt + 2.4)*10)/10, 2.2, { technique: 'kick', text: gk.name + ' sends it long.' }) + 0.6; };
    // A red card after the linesman saw what the referee did not (the record's): play goes on while the man sent off strikes the man
    // the record names, away from the ball; the linesman waves his flag; the referee stops play and goes to him; a word; the referee
    // goes to the offender and shows the record's red card at the card's own second; a direct free kick to the other side from where
    // it happened.
    const stageRedConsult = (stop, d) => {
      const S = stop.second, off = byId[d.playerId], vic = byId[d.otherId], c = stop.a.c;
      if (!off || !vic || sentOff.has(off.id) || offNow.has(off.id) || sentOff.has(vic.id) || offNow.has(vic.id)) return null;
      const Ti = Math.round((S - 25)*10)/10, whistleAt = Math.round((Ti + 2.6)*10)/10;
      while (Ti - t > 12) t = spell(t, Ti - 4, null);
      kickOffFirst();
      t = spell(t, whistleAt, null);
      if (!carrier || sentOff.has(carrier.id) || offNow.has(carrier.id)) carrier = nearest(poss, bAx, bY, bAx, bY, null, false);
      // Stage Q, Q-d3, Q23 (John, 24 December 2026: "ensure that the revised possession and commentary remain consistent with what is
      // shown, without changing authoritative match events"). The man struck and the man who strikes him are away from the ball. When the
      // ball had just gone to one of them, he was drawn at the incident and the ball where it had been won, up to 28 m away, and it
      // jumped between the two. His nearest team-mate has it instead: in the one event that gave him the ball, its line, and whatever
      // he did with it since. An official event, or a shot, is never touched: then nothing is changed.
      if (carrier && (carrier.id===vic.id || carrier.id===off.id)){
        const was = carrier, WON = [EV.TACKLE, EV.INTERCEPTION], since = []; let gained = null;
        for (let i = events.length - 1; i >= 0 && events[i].matchSecond > Ti - 14; i--){ const e = events[i]; if (e.playerId!==was.id && e.toPlayerId!==was.id) continue;
          if (e.provenance==='official' || ![EV.TACKLE, EV.INTERCEPTION, EV.CLEARANCE, EV.PASS, EV.TAKE_ON].includes(e.type)) break;
          since.push(e); if (e.toPlayerId===was.id || WON.includes(e.type)){ gained = e; break; } }
        if (gained){ const gave = gained.toPlayerId===was.id? gained.playerId : null; let best = null, bd = Infinity;
          for (const pl of onPitch(poss)){ if (pl.id===vic.id || pl.id===off.id || pl.id===gave || roleOf(pl)==='GK' || since.some(e => e.toPlayerId===pl.id)) continue; const q = standing(pl, bAx, bY), d = Math.hypot((q.x - bAx)*PX, (q.y - bY)*PY); if (d < bd){ bd = d; best = pl; } }
          if (best){ for (const e of since){ if (e===gained && gave){ e.toPlayerId = best.id; } else if (e.playerId===was.id) e.playerId = best.id; if (e.text) e.text = e.text.split(was.name).join(best.name); if (e.say) e.say = e.say.split(was.name).join(best.name); } carrier = best; } } }
      // where it happened: between where the two of them stand at the moment (they come together there), in the struck man's frame
      const vt = vic.teamId, vax = vt===poss? bAx : 1 - bAx, sv = standing(vic, vax, bY), so = standing(off, 1 - vax, bY), mx = clampAx((sv.x + 1 - so.x)/2), my = clampY((sv.y + so.y)/2);
      const place = toAbs(attackDir(p, vt, Ti), mx, my); sv.x = mx; sv.y = my;
      const ballAt = toAbs(attackDir(p, poss, whistleAt), bAx, bY), holder = carrier;
      const taker = nearest(vt, clampAx(sv.x), clampY(sv.y), clampAx(sv.x), clampY(sv.y), vic, false) || vic;
      const fkAt = Math.round((S + 5.6)*10)/10;
      official(EV.OFF_BALL, Ti, { teamId: off.teamId, playerId: off.id, victimId: vic.id, minute: d.minute, recordId: d.eventId, where: place, flagFrom: Math.round((Ti + 0.5)*10)/10, whistleAt, ballAt, holderId: holder? holder.id : null, holderTeamId: poss, fk: { spot: place, takerId: taker.id, at: fkAt }, second: !!d.second, text: null });
      const decideAt = consultAt('red', whistleAt + 0.8, place, d, 'The linesman is waving his flag: something has happened behind the referee\'s back. He stops play and goes over to him...', vt, ballAt, S - 6);
      void decideAt;
      if (poss!==vt){ poss = vt; bAx = 1 - bAx; }   // (the card is shown where the ball lies, read in the other side's frame, as cardAt reads it)
      cardAt(c, S);
      // the ball knocked to where it happened, for the free kick there (unless the half or the match ends first: the whistle does instead)
      if (S + 9.5 >= end || breaks.some(b => b.second >= S && b.second < S + 9.5)) return S + 4;
      { const dist = Math.hypot((place.x - ballAt.x)*PX, (place.y - ballAt.y)*PY), dur = Math.max(0.9, Math.min(2.2, dist/9)), arr = Math.round((S + 1.4 + dur)*10)/10;
        if (dist > 1.0) illus(EV.PASS, arr, { teamId: holder? holder.teamId : poss, playerId: holder? holder.id : null, toPlayerId: taker.id, from: ballAt, to: place, duration: dur, restart: true, say: null }); }
      // the free kick: the other side, from where it happened
      poss = vt; const sp = attackDir(p, vt, fkAt)===1? place.x : 1 - place.x; bAx = clampAx(sp); bY = place.y; carrier = taker; restartHeld = null; cornerPending = false; lastArrival = fkAt;
      const want = { ax: clampAx(bAx + r(0.06, 0.16)), y: clampY(bY + r(-0.2, 0.2)) }, rc = receiverFor(vt, want.ax, want.y, null);
      return passFrom(vt, attackDir(p, vt, fkAt), rc, fkAt, Math.max(1.0, Math.min(2.0, Math.hypot((rc.ax - bAx)*PX, (rc.y - bY)*PY)/12)), { text: null }, true) + 0.4; };
    const stoppage = (stop, t0) => {
      while (stop.second - t > 12) t = spell(t, stop.second - 6, null);
      kickOffFirst();
      const s0 = Math.round(Math.max(t + 1, Math.min(stop.second, stop.a.cap))*10)/10, st = stop.a.stop, mm = st.minute, name = id => byId[id]? byId[id].name : 'a player';
      const gone = x => !x || offNow.has(x.id) || sentOff.has(x.id) || st.inj.some(i => i.playerId===x.id) || st.subs.some(c => c.offId===x.id);
      if (gone(carrier)) carrier = nearest(poss, bAx, bY, bAx, bY, carrier, false);
      const ball = toAbs(attackDir(p, poss, s0), bAx, bY), hurt = st.inj.length > 0, leaves = st.inj.filter(i => !st.subs.some(c => c.offId===i.playerId));
      const dur = (hurt? 20 : 0) + (st.subs.length? 12 + 4*st.subs.length : 0) + (leaves.length? 8 : 0);
      official(EV.STOPPAGE, s0, { teamId: poss, at: ball, until: s0 + dur, carrierId: carrier? carrier.id : null, minute: mm, text: null });
      st.inj.forEach((x, i) => { const pl = byId[x.playerId]; let at = ball;
        if (pl){ const li = lastAt[pl.id]; if (li && s0 - li.t < 10) at = { x: li.x, y: li.y }; else { const dir = attackDir(p, pl.teamId, s0), sp = standing(pl, pl.teamId===poss? bAx : 1 - bAx, bY); at = toAbs(dir, clampAx(sp.x), clampY(sp.y)); } }
        const out = leaves.includes(x);
        official(EV.INJURY, Math.round((s0 + 0.5 + i)*10)/10, { teamId: x.teamId, playerId: x.playerId, minute: mm, at, leaves: out, until: s0 + (out? 20 + 8 : 18),
          text: name(x.playerId) + (out? ' is hurt and cannot go on. ' + teamName(p, x.teamId) + ' have no change left to make.' : ' is down injured.') }); });
      st.subs.forEach((c, i) => { const s1 = Math.round((s0 + (hurt? 18 : 1) + 4*i)*10)/10;
        official(EV.SUBSTITUTION, s1, { teamId: c.teamId, playerId: c.offId, onId: c.onId, minute: mm, why: c.why, until: s1 + 12,
          text: 'Substitution for ' + teamName(p, c.teamId) + ': ' + name(c.onId) + ' comes on for ' + name(c.offId) + (c.why==='injury'? ', who is injured.' : '.') }); });
      // who is on now, and where they stand: the record's places after the minute
      for (const c of st.subs){ offNow.add(c.offId); offNow.delete(c.onId); anchors[c.onId] = anchors[c.offId]; }
      for (const x of leaves) offNow.add(x.playerId);
      for (const log of (SUB.slots || [])){ const e = log.filter(v => v[0] <= mm).pop(); if (e) for (const v of e[1]){ const pl = byId[String(v[0])]; if (pl && v[1]!==pl.role) roleNow[pl.id] = v[1]; else if (pl) delete roleNow[pl.id]; } }
      if (gone(carrier) || (carrier && offNow.has(carrier.id))) carrier = nearest(poss, bAx, bY, bAx, bY, null, false);
      return s0 + dur; };
    const nextStop = () => { const a = anchorsList[ai]; const b = breaks.find(x=>x.second>t); return (a && (!b || a.second<=b.second))? { kind:a.kind, second:a.second, a } : (b? { kind:b.type, second:b.second } : null); };
    // the other side wins the ball at `t0` for a scripted sequence: a tackle on the man in possession where he is, or,
    // when the ball is dead on a goal-kick spot in the keeper's hands, the goal kick is taken long and cut out in
    // midfield (nobody tackles a keeper holding a dead ball). Leaves the state consistent; returns the second play resumes.
    const winBack = (team, t0) => {
      if (restartHeld && carrier && roleOf(carrier)==='GK'){
        const d0 = attackDir(p, poss, t0); const dur = 1.9;
        const tgt = { ax: clampAx(r(0.42, 0.56)), y: clampY(0.5 + r(-0.3, 0.3)) };
        const opp = nearest(team, 1 - tgt.ax, tgt.y, 1 - tgt.ax, tgt.y, null, true);
        const launch = Math.max(t0, restartHeld.at + 1);
        illus(EV.INTERCEPTION, Math.ceil(launch + dur), { teamId: poss, playerId: carrier.id, toPlayerId: opp? opp.id : null, from: toAbs(d0, bAx, bY), to: toAbs(d0, tgt.ax, tgt.y), duration: dur, text: opp? opp.name+' wins the header from the goal kick.' : null });
        turnoverTo(tgt.ax, tgt.y, opp); return Math.ceil(launch + dur) + CONTROL_BEAT;
      }
      const opp = nearest(team, 1-bAx, bY, 1-bAx, bY, null, false);
      const at = toAbs(attackDir(p, poss, t0), bAx, bY);
      illus(EV.TACKLE, Math.round(t0)+2, { teamId: team, playerId: opp? opp.id : null, at, text: opp? (opp.name+' wins it back.') : null });
      poss = team; bAx = 1-bAx; carrier = opp; restartHeld = null; return Math.round(t0)+3.5;
    };
    // a kick-off just taken is kicked before anything else happens to the ball (a tackle on the centre spot before the
    // first touch is no restart at all)
    const kickOffFirst = () => {
      if (!(t >= lastKickOff && t - lastKickOff < 1.5 && carrier)) return;
      t = kickOffTap();
    };
    // ---- stage B2: a direct free kick, played from the match's record ----
    // Everything that is a fact comes from the record: the side, the minute, who was fouled and who gave it away, where
    // (in metres from the goal attacked), the card, the taker, what became of it, where the kick went, which way the
    // goalkeeper went and how it was struck. The view adds only how it looks: who stands in the wall, the run-up, the words.
    let fkPending = null;                              // the foul has been given and the ball lies dead at the spot
    const AREA_AX = 1 - 16.5/PX, AREA_HALF_Y = 20.16/PY;   // the penalty area, in a side's attacking frame
    const FK_SHOWN = { goal: true, saved: true, woodwork: true, wide: false, wall: false };   // John, 5 December 2026: shown in the highlights when it is a goal, a save, the post or the bar; wide, over and into the wall are not
    const fkPlan = (e, second) => {
      const team = e.teamId, dir = attackDir(p, team, second), sg = dir===1? 1 : -1;                // sg: across the pitch, which way is the taker's right
      const ax = Math.max(0.55, Math.min(0.975, 1 - e.x/PX)), y = Math.max(0.04, Math.min(0.96, 0.5 + sg*e.y/PY));
      const dx = (1 - ax)*PX, dy = (0.5 - y)*PY, dist = Math.hypot(dx, dy);
      const h = MD.hashString(p.matchId + ':fk:' + e.minute + ':' + e.takerId) >>> 0;
      // the wall: ten yards from the ball, on the line from the ball to a point 1.8 m to the ball's own side of the middle of
      // the goal, so that it covers the near post and the goalkeeper has the other side (a kick from straight in front: one
      // side or the other, the same every time this kick is built)
      const near = Math.abs(dy) > 2? (dy > 0? -1 : 1) : ((h >>> 9) & 1? 1 : -1);                    // which side of the goal, across the pitch, the wall covers
      const wdx = dx, wdy = dy + near*1.8, wd = Math.hypot(wdx, wdy);
      const wallAt = { ax: ax + 9.15*wdx/wd/PX, y: y + 9.15*wdy/wd/PY };
      const wide = Math.abs(dy)/Math.max(1, dx) > 0.5; const n = Math.max(2, (dist <= 22? 5 : dist <= 27? 4 : 3) - (wide? 1 : 0));
      const wallLine = { x: -wdy/wd, y: wdx/wd };                                                   // along the wall, in metres (the attacking frame)
      const col = e.aim % 3, high = e.outcome==='goal' || e.outcome==='saved'? e.aim >= 3 : false;
      const jit = ((h % 100)/100 - 0.5);                                                            // the same for this kick every time it is built
      let ty, tz, outcome;
      if (e.outcome==='goal'){ ty = 0.5 + sg*(col - 1)*0.72*POST_Y + jit*0.012; tz = high? 0.6 + 0.16*((h>>>3) % 100)/100 : 0.07 + 0.14*((h>>>3) % 100)/100; outcome = 'goal'; }
      else if (e.outcome==='saved'){ const held = e.dive===1 && col===1; outcome = held? 'catch' : 'parry'; ty = 0.5 + sg*(col - 1)*0.6*POST_Y + jit*0.01;
        tz = held? (high? 0.56 : 0.4) : high? 0.49 : ((h>>>5) % 5 < 3? 0.14 : 0.317); }                 // at the height of a hand: 1.47 m high, 0.42 m low or 0.95 m at the waist; held at the chest or above the head
      else if (e.outcome==='woodwork'){ const bar = e.aim===1; outcome = bar? 'bar' : 'post'; ty = bar? 0.5 + jit*0.07 : 0.5 + sg*(e.aim - 1)*POST_Y; tz = bar? BAR_Z : 0.1 + 0.5*((h>>>3) % 100)/100; }
      else if (e.outcome==='wide'){ const over = e.aim===1; outcome = over? 'over' : 'wide'; ty = over? 0.5 + jit*0.09 : 0.5 + sg*(e.aim - 1)*(POST_Y + (0.6 + 2.4*((h>>>3) % 100)/100)/PY); tz = over? 0.95 : 0.05 + 0.45*((h>>>7) % 100)/100; }
      else { outcome = 'wall'; ty = 0.5; tz = 0.4; }
      const dur = Math.round(Math.max(0.75, Math.min(1.5, dist/(e.how===3? 26 : e.how===2? 21 : 22)))*10)/10;
      return { e, team, dir, sg, ax, y, dist, wallAt, wallLine, near, n, col, high, outcome, ty, tz, dur, h, wait: 16 + h % 5, shown: !!FK_SHOWN[e.outcome] };
    };
    // Play runs to the foul: the side fouled has the ball and works it to the man who is fouled, at the place the record
    // gives, and he is brought down there at second F (for handball it is played against the man who handles it). The card
    // for it, if the record ties one, is shown two seconds on, at that card's own official second. The ball then lies dead
    // at the spot with the taker over it until the kick at kickAt.
    const stageFkFoul = (g, F, kickAt, card) => {
      const e = g.e, team = g.team;
      while (F - t > 15) t = spell(t, F - 11, null);
      kickOffFirst();
      if (cornerPending && carrier && F - t > 9){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.86, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }
      if (poss!==team) t = winBack(team, t);
      if (!carrier || carrier.teamId!==team || sentOff.has(carrier.id)) carrier = nearest(team, bAx, bY, bAx, bY, null, false);
      const fouler = byId[e.foulerId], handball = e.why==='handball';
      const victim = (!handball && e.fouledId && byId[e.fouledId] && !sentOff.has(e.fouledId))? byId[e.fouledId] : nearest(team, g.ax, g.y, g.ax, g.y, carrier, false) || carrier;
      beginChance();                                                     // the foul, the wall, the kick and what follows are one sequence
      const farOf = () => Math.hypot((g.ax - bAx)*PX, (g.y - bY)*PY);
      // the ball to the man who is fouled, at the spot: through another man first when it is a long way, or when he has it himself
      if (carrier && victim && (farOf() > 34 || carrier.id===victim.id || (handball && farOf() < 8)) && F - t > 6.5 && (farOf() > 3 || handball)){
        const mid = receiverFor(team, clampAx(handball && farOf() < 8? g.ax - 0.14 : (bAx + g.ax)/2), clampY((bY + g.y)/2), null);
        if (mid.pl.id!==victim.id && mid.pl.id!==carrier.id){ const d = Math.hypot((mid.ax - bAx)*PX, (mid.y - bY)*PY); t = passFrom(team, g.dir, mid, Math.round(t*10)/10, Math.max(1.0, Math.min(2.2, d/15))) + 0.9; } }
      const spot = toAbs(g.dir, g.ax, g.y);
      if (handball && carrier){
        // handball: the ball is played forward and strikes the arm of the man the record names, where the record puts it
        const dur = Math.max(0.6, Math.min(2.0, farOf()/17)), launch = Math.round(Math.max(t, F - 0.2 - dur)*10)/10; F = Math.round((launch + dur + 0.2)*10)/10;
        illus(EV.INTERCEPTION, Math.round((launch + dur)*10)/10, { teamId: team, playerId: carrier.id, toPlayerId: fouler.id, from: toAbs(g.dir, bAx, bY), to: Object.assign({ z: 0.3 }, spot), duration: dur, handball: true, text: null });
        bAx = g.ax; bY = g.y; lastArrival = launch + dur;
      }
      else if (carrier && victim && carrier.id!==victim.id){ const dur = Math.max(0.9, Math.min(2.4, farOf()/15)); passFrom(team, g.dir, { pl: victim, ax: g.ax, y: g.y }, Math.round(Math.max(t, F - 1.3 - dur)*10)/10, dur, {}, true); F = Math.max(F, Math.ceil(lastArrival*10)/10 + 0.6); }
      else { bAx = g.ax; bY = g.y; }                                     // he has it there himself
      const lines = [' brings down ', ' goes through the back of ', ' catches ', ' trips '];
      illus(EV.FOUL, F, { teamId: other(team), playerId: e.foulerId, victimId: handball? null : (victim? victim.id : null), handball, at: spot, setPiece: 'fk', text: handball? 'Handball by '+fouler.name+'.' : fouler.name + lines[ri(0, lines.length-1)] + (victim? victim.name : 'his man') + '.' });
      if (card) cardAt(card, F + 2);
      // who stands in the wall: the men of the other side nearest where it forms (not their goalkeeper, nobody sent off)
      // (the man being shown a card for it is not one of them: he is with the referee.) They stand shoulder to shoulder
      // across the line of the kick, in the order they stand across the pitch, so nobody crosses over to his place.
      const def = other(team); const men = onPitch(def).filter(x => roleOf(x)!=='GK' && !(card && x.id===e.foulerId)).map(pl => { const st = standing(pl, 1 - g.ax, g.y); return { pl, y: st.y, d: Math.hypot((st.x - (1 - g.wallAt.ax))*PX, (st.y - g.wallAt.y)*PY) }; }).sort((a, b) => a.d - b.d).slice(0, g.n);
      men.sort((a, b) => (a.y - b.y)*(g.wallLine.y >= 0? 1 : -1));
      const GAP = 0.62; g.spots = men.map((o, i) => { const k = (i - (men.length - 1)/2)*GAP; return { id: o.pl.id, ax: g.wallAt.ax + k*g.wallLine.x/PX, y: g.wallAt.y + k*g.wallLine.y/PY }; });
      const wall = g.spots.map(o => o.id);
      const taker = byId[e.takerId];
      g.detail = { how: e.how, col: g.col, high: g.high, dive: e.dive, near: g.near, wall, wallAt: toAbs(g.dir, g.wallAt.ax, g.wallAt.y), wallSpots: g.spots.map(o => Object.assign({ id: o.id }, toAbs(g.dir, o.ax, o.y))), distance: Math.round(g.dist), outcome: e.outcome, run: (g.h >>> 11) % 100 };
      illus(EV.FREE_KICK, Math.round((F + 2.6)*10)/10, { teamId: team, playerId: taker.id, at: spot, kickAt, wall, wallAt: g.detail.wallAt, distance: g.detail.distance, shown: g.shown, setPiece: 'fk', fk: g.detail, text: 'Free kick to '+teamName(p, team)+', '+g.detail.distance+' metres out.' });
      poss = team; bAx = g.ax; bY = g.y; carrier = taker; restartHeld = null; cornerPending = false; fkPending = g; t = F + 3;
    };
    // the kick that was not scored: struck at K, and everything after it (the save held, the corner, the goal kick, the clearance) as for any shot
    const takeFk = (g, K, until) => {
      const e = g.e; poss = g.team; bAx = g.ax; bY = g.y; carrier = byId[e.takerId]; hardStop = until + 1; stopKind = null;
      const back = shoot(g.team, g.dir, K, 'freekick', 0, g.outcome, until, { fk: { dur: g.dur, y: g.ty, z: g.tz, detail: g.detail, wallAt: g.wallAt, spots: g.spots, shown: g.shown } });
      // the players were standing round the penalty area for it: a few seconds for them to get back to their places before
      // play goes on (the side that has the ball keeps it meanwhile)
      endChance(); fkPending = null; return Math.max(back, K + g.dur + 1) + 3;
    };
    // the kick that was scored: the official goal, on its official second, from the spot
    const fkGoal = (g, s0, until) => {
      const e = g.e, taker = byId[e.takerId] || null; const who = s0.playerName || 'The taker';
      if (log) log[s0.eventId] = { rng: rnd.state(), from: until - g.dur - g.wait, kind: 'fk', technique: 'freekick' };
      official(EV.GOAL, until, { teamId: g.team, playerId: s0.playerId, playerName: s0.playerName, minute: s0.minute, period: s0.period, from: toAbs(g.dir, g.ax, g.y), to: toAbs(g.dir, 1, g.ty, g.tz), duration: g.dur, technique: 'freekick', setPiece: 'fk', fk: g.detail, eventRef: s0.eventId, say: who+' takes the free kick...', text: who+' scores direct from the free kick for '+teamName(p, g.team)+(s0.period==='extraTime'? ' in extra time' : '')+'!' });
      lastGoalKind = 'fk'; endChance(); fkPending = null; poss = other(g.team); bAx = 0.5; bY = 0.5; carrier = null; return until;
    };
    // ---- stage B3: a penalty, played from the match's record ----
    // The record gives the side, the minute, the man fouled and the man who gave it away (or the handball, or the goalkeeper
    // bringing his man down), where in the area, the card, the taker, what became of it, where the kick went and which way the
    // goalkeeper went. The view adds how it looks: the run-up, how it is struck, the waiting, the words.
    let penPending = null;
    const PEN_SPOT = 1 - 11/PX;
    const penPlan = (e, second, waitOverride, dirOverride) => {
      const team = e.teamId, dir = dirOverride || attackDir(p, team, second), sg = dir===1? 1 : -1;   // (dirOverride: a shoot-out's end, stage B4)
      const h = penHash(e), style = penStyleOf(e), dur = penDurOf(e);
      const fx = Math.max(1.6, Math.min(15.5, e.x)), fyM = Math.max(-19.5, Math.min(19.5, e.y));
      const fax = 1 - fx/PX, fy = clampY(0.5 + sg*fyM/PY);                                       // (not clampAx: a foul can be a stride from the goal line)                                 // where the foul was, in the side's attacking frame
      const col = e.aim % 3, high = (e.outcome==='goal' || e.outcome==='saved')? e.aim >= 3 : false;
      const jit = ((h % 100)/100 - 0.5);
      let ty, tz, outcome;
      if (e.outcome==='goal'){
        if (style==='dink'){ ty = 0.5 + jit*0.02; tz = 0.34 + 0.1*((h>>>3) % 100)/100; }
        else { ty = 0.5 + sg*(col - 1)*(0.62 + 0.2*((h>>>9) % 100)/100)*POST_Y + (col===1? jit*0.03 : 0); tz = high? 0.55 + 0.2*((h>>>3) % 100)/100 : 0.04 + 0.12*((h>>>3) % 100)/100; }
        outcome = 'goal'; }
      else if (e.outcome==='saved'){ const held = e.dive===1 && col===1; outcome = held? 'catch' : 'parry'; ty = 0.5 + sg*(col - 1)*0.55*POST_Y + jit*0.01;
        tz = held? (high? 0.56 : 0.4) : high? 0.49 : ((h>>>5) % 5 < 3? 0.14 : 0.317); }
      else if (e.outcome==='woodwork'){ const bar = e.aim===1; outcome = bar? 'bar' : 'post'; ty = bar? 0.5 + jit*0.06 : 0.5 + sg*(e.aim - 1)*POST_Y; tz = bar? BAR_Z : 0.08 + 0.55*((h>>>3) % 100)/100; }
      else { const over = e.aim===1; outcome = over? 'over' : 'wide'; ty = over? 0.5 + jit*0.08 : 0.5 + sg*(e.aim - 1)*(POST_Y + (0.3 + 1.6*((h>>>3) % 100)/100)/PY); tz = over? 0.95 : 0.05 + 0.4*((h>>>7) % 100)/100; }
      const consult = (DBON && consultPen.has(e))? consultPen.get(e) : null;   // (Stage D, D-b: given after the referee asked his linesman: the wait is the longer for it)
      const wait = (waitOverride || penWaitOf(e)) + (consult? CONS : 0);
      return { e, team, dir, sg, ax: PEN_SPOT, y: 0.5, fax, fy, col, high, outcome, ty, tz, dur, h, style, wait, tense: penTense(e), consult };
    };
    // Play runs to the foul in the area: the side given the penalty has the ball and works it to the man who is fouled, where
    // the record puts it, and he is brought down there at second F (by the goalkeeper, coming off his line, when the record
    // says so; for handball the ball strikes the arm of the man the record names). The referee points to the spot, the card
    // for it (if the record ties one) is shown on its own official second, and the taker takes the ball to the spot.
    const stagePenFoul = (g, F, kickAt, card) => {
      const e = g.e, team = g.team;
      while (F - t > 15) t = spell(t, F - 11, null);
      kickOffFirst();
      if (cornerPending && carrier && F - t > 9){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.86, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }
      if (poss!==team) t = winBack(team, t);
      if (!carrier || carrier.teamId!==team || sentOff.has(carrier.id)) carrier = nearest(team, bAx, bY, bAx, bY, null, false);
      const fouler = byId[e.foulerId], handball = e.why==='handball', byKeeper = e.why==='keeper' || roleOf(fouler)==='GK';
      const victim = (!handball && e.fouledId && byId[e.fouledId] && !sentOff.has(e.fouledId))? byId[e.fouledId] : nearest(team, g.fax, g.fy, g.fax, g.fy, carrier, false) || carrier;
      beginChance();                                                     // the foul, the award, the kick and what follows are one sequence
      const farOf = () => Math.hypot((g.fax - bAx)*PX, (g.fy - bY)*PY);
      // towards the area through another man first when it is a long way, or when the man to be fouled has it himself
      if (carrier && victim && (farOf() > 30 || carrier.id===victim.id || (handball && farOf() < 8)) && F - t > 6.5){
        const mid = receiverFor(team, clampAx(Math.min(0.8, (bAx + g.fax)/2)), clampY((bY + g.fy)/2), null);
        if (mid.pl.id!==(victim? victim.id : null) && mid.pl.id!==carrier.id){ const d = Math.hypot((mid.ax - bAx)*PX, (mid.y - bY)*PY); t = passFrom(team, g.dir, mid, Math.round(t*10)/10, Math.max(1.0, Math.min(2.2, d/15))) + 0.9; } }
      const foulAt = toAbs(g.dir, g.fax, g.fy);
      if (handball && carrier){
        // handball: a cross or a pass into the area strikes the arm of the man the record names
        const dur = Math.max(0.7, Math.min(2.0, farOf()/17)), launch = Math.round(Math.max(t, F - 0.2 - dur)*10)/10; F = Math.round((launch + dur + 0.2)*10)/10;
        illus(EV.INTERCEPTION, Math.round((launch + dur)*10)/10, { teamId: team, playerId: carrier.id, toPlayerId: fouler.id, from: toAbs(g.dir, bAx, bY), to: Object.assign({ z: 0.32 }, foulAt), duration: dur, handball: true, text: null });
        bAx = g.fax; bY = g.fy; lastArrival = launch + dur;
      }
      else if (carrier && victim && carrier.id!==victim.id){
        // a ball played in to him, into the area (through the defence when the keeper is to come out for it)
        const dur = Math.max(0.9, Math.min(2.4, farOf()/15)); passFrom(team, g.dir, { pl: victim, ax: g.fax, y: g.fy }, Math.round(Math.max(t, F - (byKeeper? 1.1 : 1.3) - dur)*10)/10, dur, {}, true); F = Math.max(F, Math.ceil(lastArrival*10)/10 + (byKeeper? 0.7 : 0.6)); }
      else { bAx = g.fax; bY = g.fy; }                                   // he has it there himself
      const lines = byKeeper? [' comes out and brings down ', ' takes the legs of ', ' clatters into '] : [' brings down ', ' trips ', ' pulls back ', ' catches '];
      illus(EV.FOUL, F, { teamId: other(team), playerId: e.foulerId, victimId: handball? null : (victim? victim.id : null), handball, keeper: byKeeper, at: foulAt, setPiece: 'pen', text: handball? 'Handball by '+fouler.name+' in the area!' : fouler.name + lines[ri(0, lines.length-1)] + (victim? victim.name : 'his man') + ' in the area!' });
      if (card) cardAt(card, F + 2.5);
      // Stage D, D-b: the record's penalty, given after the referee asked his linesman: the linesman's flag waved, the whistle, the
      // referee to his linesman and a word; then he points to the spot (the penalty is the record's, the decision only ever that)
      if (g.consult){ const fl = byId[e.foulerId]; F = consultAt('penalty', F + 1.4, foulAt, g.consult, (fl? fl.name : 'The defender') + '\'s challenge... the linesman is waving his flag, and the referee goes over to him...', team, null, F + CONS); lastConsult.calledAt = Math.round((F + 0.3)*10)/10; }   // (the decision CONS after the foul: the wait for the kick after it is as long as ever; the linesman calls him from the foul)
      const taker = byId[e.takerId];
      g.detail = { pen: true, style: g.style, col: g.col, high: g.high, dive: e.dive, outcome: e.outcome, run: (g.h >>> 11) % 100, tense: g.tense, why: handball? 'handball' : byKeeper? 'keeper' : 'foul', foulAt, foulT: F, wait: g.wait };
      const spot = toAbs(g.dir, g.ax, g.y);
      illus(EV.PENALTY, Math.round((F + 1.2)*10)/10, { teamId: team, playerId: taker.id, at: spot, foulAt, kickAt, shown: true, setPiece: 'pen', pen: g.detail, text: ['Penalty!', 'The referee points to the spot!', 'Penalty to '+teamName(p, team)+'!'][g.h % 3] });
      poss = team; bAx = g.ax; bY = g.y; carrier = taker; restartHeld = null; cornerPending = false; penPending = g; t = F + 3;
    };
    // the kick that was not scored, struck at K: a save (held, or pushed out and cleared: the record has no rebound), the
    // woodwork, or wide or over for a goal kick
    const takePen = (g, K, until) => {
      const e = g.e; poss = g.team; bAx = g.ax; bY = g.y; carrier = byId[e.takerId]; hardStop = until + 1; stopKind = null;
      const back = shoot(g.team, g.dir, K, 'penalty', 0, g.outcome, until, { fk: { dur: g.dur, y: g.ty, z: g.tz, detail: g.detail, shown: true, pen: true } });
      endChance(); penPending = null; return Math.max(back, K + g.dur + 1) + 3;
    };
    // the kick that was scored: the official goal, on its official second, from the spot
    const penGoal = (g, s0, until) => {
      const who = s0.playerName || 'The taker';
      if (log) log[s0.eventId] = { rng: rnd.state(), from: until - g.dur - g.wait, kind: 'pen', technique: 'penalty' };
      official(EV.GOAL, until, { teamId: g.team, playerId: s0.playerId, playerName: s0.playerName, minute: s0.minute, period: s0.period, from: toAbs(g.dir, g.ax, g.y), to: toAbs(g.dir, 1, g.ty, g.tz), duration: g.dur, technique: 'penalty', setPiece: 'pen', fk: g.detail, eventRef: s0.eventId, say: who+' steps up...', text: who+' scores from the penalty spot for '+teamName(p, g.team)+(s0.period==='extraTime'? ' in extra time' : '')+'!' });
      lastGoalKind = 'pen'; endChance(); penPending = null; poss = other(g.team); bAx = 0.5; bY = 0.5; carrier = null; return until;
    };
    // ---- stage B4: the penalty shoot-out, kick by kick, from the match's record (official.shootOut) ----
    // The record has every kick in order (its taker, what came of it, where it went and which way the goalkeeper went) and the
    // official winner. The laws of 1991: the referee's choice of goal, the toss for who kicks first, five kicks each in turn,
    // the shoot-out over as soon as one side cannot be caught, then one each until one scores and the other does not; nobody
    // sent off kicks; the goalkeepers take turns in goal. The view adds the walk from the centre circle, the ball brought to the
    // spot and placed, the waiting (longer as it goes on, longest for a kick that can decide it), the run-up and the strike, and
    // the ball fetched back for the next man. Its goals are no player's goals and its kicks are nobody's shots: they are events
    // of their own (SHOOTOUT_KICK, SHOOTOUT_SHOT, SHOOTOUT_BALL), so no score, shot or rating can count them.
    const SO_WALK = 12, SO_GATHER = 16, SO_NEXT = 1.6;
    function stageShootOut(so, start){
      const hs = MD.hashString(p.matchId + ':so') >>> 0, dir = (hs & 1)? 1 : -1;               // the end the referee chooses
      const spotAx = PEN_SPOT, pick = toAbs(dir, spotAx - 1.3/PX, 0.5 + ((hs >>> 3) % 2? 1 : -1)*0.9/PY);   // where the ball is left for each taker: a stride from the spot
      const spot = toAbs(dir, spotAx, 0.5);
      // the ball, from where the final whistle left it, knocked to the penalty area by the nearest man
      { const from = toAbs(attackDir(p, poss, start), bAx, bY), d = Math.hypot((from.x - pick.x)*PX, (from.y - pick.y)*PY), who = carrier || nearest(poss, bAx, bY, bAx, bY, null, false);
        illus(EV.SHOOTOUT_BALL, Math.round((start + 6 + Math.min(2.5, d/18))*10)/10, { teamId: who? who.teamId : null, playerId: who? who.id : null, from, to: pick, duration: Math.round(Math.max(0.8, Math.min(2.5, d/18))*10)/10, text: null }); }
      const sc = [0, 0], n = [0, 0], firstH = so.first===p.teams.home.id; let S = start + SO_GATHER, lastAt = start;
      so.kicks.forEach((k, i) => {
        const side = k.teamId===p.teams.home.id? 0 : 1; n[side]++;
        const other = 1 - side, sudden = i >= 10, rS = Math.max(0, 5 - n[side]), rO = Math.max(0, 5 - n[other]);
        // can this kick settle it? (scored, or missed, it would put one side out of reach; in sudden death, the second kick of a round)
        const can = sudden? (i % 2===1) : (sc[side] + 1 > sc[other] + rO || sc[other] > sc[side] + rS);
        const e = { teamId: k.teamId, takerId: k.takerId, aim: k.aim, dive: k.dive, outcome: k.outcome, minute: 200 + i, x: 11, y: 0, why: 'foul' };
        const tense = i >= 6 || sudden || can;
        let pause = Math.round(Math.min(6.5, 1.6 + 0.3*i + (sudden? 1.2 : 0) + (can? 1.6 : 0))*10)/10;
        // a long sudden death (the B4 closeout, John's decision of 21:00): the first kick of each round from the second round on,
        // which cannot settle it, is waited for a little less each time, to 3.6 s; the kick that can settle it keeps its full wait
        if (i >= 12 && !can) pause = Math.max(3.6, Math.round((pause - 0.6*(i - 11))*10)/10);
        const g = penPlan(e, S, 20, dir);
        const det = { pen: true, so: true, style: g.style, col: g.col, high: g.high, dive: k.dive, outcome: k.outcome, run: (g.h >>> 11) % 100, tense, pause, n: i + 1, round: Math.ceil((i + 1)/2), sudden, can, side: side? 'A' : 'H' };
        const T = MD.penTiming(det, 0, 100), C = S + SO_WALK, K = Math.round((C + 2.0 + T.back + pause + T.runT)*10)/10, A = Math.round((K + g.dur)*10)/10;
        const taker = byId[k.takerId], keeper = gkOf(side? p.teams.home.id : p.teams.away.id);         // the other side's goalkeeper
        if (k.outcome==='goal') sc[side]++;
        det.score = [sc[0], sc[1]]; det.collect = C; det.walkFrom = S; det.decisive = i===so.kicks.length - 1;
        const who = taker.name + ' (' + teamName(p, k.teamId) + ')';
        illus(EV.SHOOTOUT_KICK, Math.round(S*10)/10, { teamId: k.teamId, playerId: k.takerId, keeperId: keeper? keeper.id : null, at: spot, ballAt: pick, kickAt: K, so: det, text: (det.sudden? 'Sudden death. ' : '') + 'Penalty ' + det.n + ': ' + who + ' walks forward.' });
        const to = toAbs(dir, g.outcome==='over'? 0.999 : (g.outcome==='wide'? 0.995 : g.outcome==='post' || g.outcome==='bar'? 0.999 : g.outcome==='goal'? 1 : 0.985), g.ty, g.tz);
        const said = k.outcome==='goal'? 'Scores!' : k.outcome==='saved'? 'Saved by ' + (keeper? keeper.name : 'the goalkeeper') + '!' : k.outcome==='woodwork'? (g.outcome==='bar'? 'Off the crossbar!' : 'Off the post!') : (g.outcome==='over'? 'Over the bar!' : 'Wide!');
        illus(EV.SHOOTOUT_SHOT, A, { teamId: k.teamId, playerId: k.takerId, keeperId: keeper? keeper.id : null, from: spot, to, duration: g.dur, technique: 'penalty', setPiece: 'so', fk: det, outcome: k.outcome, save: g.outcome==='catch' || g.outcome==='parry'? g.outcome : undefined, miss: g.outcome==='wide' || g.outcome==='over'? g.outcome : undefined, woodwork: g.outcome==='post' || g.outcome==='bar'? g.outcome : undefined,
          text: said + ' ' + teamName(p, p.teams.home.id) + ' ' + sc[0] + '-' + sc[1] + ' ' + teamName(p, p.teams.away.id) + '.' });
        // the ball fetched back and left a stride from the spot for the next man (the goalkeeper who faced it rolls it out)
        if (!det.decisive) illus(EV.SHOOTOUT_BALL, Math.round((A + 3.4)*10)/10, { teamId: keeper? keeper.teamId : null, playerId: keeper? keeper.id : null, from: to, to: pick, duration: 1.1, text: null });
        S = A + SO_NEXT; lastAt = A;
      });
      return Math.round((lastAt + 8)*10)/10;                               // (the result is given once the winners have reached their hero: the picture ends there)
    }
    let guard = 0;
    while (t < end && guard++ < 3000){
      const stop = nextStop(); if (!stop) break;
      hardStop = stop.second; stopKind = stop.kind;
      if (stop.kind==='goal' && stop.a.pen){
        // stage B3: this goal was a penalty
        stopKind = 'card'; const g = (penPending && penPending.e===stop.a.pen)? penPending : penPlan(stop.a.pen, stop.second, stop.a.penWait);
        if (penPending!==g) stagePenFoul(g, stop.second - g.dur - g.wait, stop.second - g.dur, null);
        t = penGoal(g, stop.a.s, stop.second); ai++;
        if (t + 12 < end && !breaks.some(b=>b.second>=t && b.second<t+12)){ t += 11; kickOff(t, poss, EV.KICK_OFF); }
      } else if (stop.kind==='pen'){
        // stage B3: a penalty that was not scored
        stopKind = 'card'; const g = (penPending && penPending.e===stop.a.pen)? penPending : penPlan(stop.a.pen, stop.second, stop.a.penWait);
        if (penPending!==g) stagePenFoul(g, stop.second - g.wait, stop.second, null);
        ai++; const nx = nextStop(); t = takePen(g, stop.second, (nx? nx.second : end) - 2);
      } else if (stop.kind==='card' && stop.a.tiedPen){
        // stage B3: this card is the card for a penalty's foul, shown while the players protest
        stopKind = 'card'; const k = anchorsList[ai+1], g = penPlan(stop.a.tiedPen, k.second, k.penWait);
        stagePenFoul(g, stop.second - 2.5, k.kind==='pen'? k.second : k.second - g.dur, stop.a.c); ai++;
      } else if (stop.kind==='goal' && stop.a.fk){
        // stage B2: this goal was a direct free kick
        stopKind = 'card'; const g = (fkPending && fkPending.e===stop.a.fk)? fkPending : fkPlan(stop.a.fk, stop.second);
        if (fkPending!==g) stageFkFoul(g, stop.second - g.dur - g.wait, stop.second - g.dur, null);
        t = fkGoal(g, stop.a.s, stop.second); ai++;
        if (t + 12 < end && !breaks.some(b=>b.second>=t && b.second<t+12)){ t += 11; kickOff(t, poss, EV.KICK_OFF); }
      } else if (stop.kind==='fk'){
        // stage B2: a direct free kick that was not scored
        stopKind = 'card'; const g = (fkPending && fkPending.e===stop.a.fk)? fkPending : fkPlan(stop.a.fk, stop.second);
        if (fkPending!==g) stageFkFoul(g, stop.second - g.wait, stop.second - g.dur, null);
        ai++; const nx = nextStop(); t = takeFk(g, stop.second, (nx? nx.second : end) - 2);
      } else if (stop.kind==='offside' || stop.kind==='nogoal'){
        // Stage D, D-a: the side caught offside has the ball in the seconds before; the incident from the record
        const ng = stop.kind==='nogoal', inc = stop.a.inc, team = inc.teamId, att = byId[inc.playerId], buildUp = ng? 16 : 11;
        if (!att || sentOff.has(att.id) || offNow.has(att.id)){ ai++; continue; }
        while (stop.second - t > buildUp + 8) t = spell(t, stop.second - buildUp, null);
        kickOffFirst();
        if (cornerPending && carrier){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.86, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }
        if (poss!==team) t = winBack(team, t);
        if (!carrier || carrier.teamId!==poss) carrier = nearest(poss, bAx, bY, bAx, bY, null, false);
        if (carrier && carrier.id===att.id){ const d0 = attackDir(p, poss, t), mate = nearest(poss, bAx, clampY(bY + (bY < 0.5? 0.15 : -0.15)), bAx, bY, att, false); passFrom(poss, d0, { pl: mate, ax: clampAx(bAx - 0.02), y: clampY(bY + (bY < 0.5? 0.15 : -0.15)) }, Math.round(t*10)/10, 1.2); t = lastArrival + 1.0; }
        t = incident(inc, Math.max(t, stop.second - buildUp), stop.second, ng); ai++;
      } else if (stop.kind==='appeal'){
        // Stage D, D-b: a penalty appeal turned down, from the record
        const back = stageAppeal(stop); if (back!==null) t = back; ai++;
      } else if (stop.kind==='stoppage'){
        t = stoppage(stop, t); ai++;
      } else if (stop.kind==='card' && stop.a.tied){
        // stage B2: this card is the card for a free kick's foul: the foul is the record's, where the record puts it
        stopKind = 'card'; const k = anchorsList[ai+1], g = fkPlan(stop.a.tied, k.second);
        stageFkFoul(g, stop.second - 2, k.second - g.dur, stop.a.c); ai++;
      } else if (stop.kind==='goal'){
        // leaning play stops a little earlier before a goal, so the goal's own build-up can begin on the second it always began
        const pp = passports? passports[stop.a.s.eventId] : null;
        // (Stage Q, Q-b2, passage 5: some goals are scored on the break. The other side keeps the ball a little longer, the scoring
        // side wins it in its own half or in midfield, and the goal comes within a quarter of a minute: carried out, a ball forward
        // early, and the finish. Only where the goal's kind allows: a ball slid through, a run through, a shot from range.)
        // (In a leaning match the goal is what it was in the plain one: on the break if it was there, and not otherwise.)
        const brkWant = QP && (pp? !!pp.brk : qrng('gb', stop.second)() < QB2_STYLE.GOAL_BREAK);
        const buildUp = pp? Math.min(stop.second - t, Math.max(24, stop.second - pp.from + 3)) : Math.min(24, stop.second - t);
        while (stop.second - t > buildUp + 8) t = spell(t, stop.second - buildUp, null);
        kickOffFirst();
        // the scoring side takes over for the scripted build-up: they win it back first
        let brk = false;
        if (poss!==stop.a.s.teamId){
          if (cornerPending && carrier){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.86, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }   // a corner just awarded: take it short first
          const held = !!(restartHeld && carrier && roleOf(carrier)==='GK');
          // (a break, where the ball is in the part of the pitch a break starts from: the side that is about to lose it keeps the ball, a
          // pass at a time, until some sixteen seconds before the goal; then it is won. Anywhere else, and whenever the scoring side
          // already has the ball, the goal has the build-up it always had.)
          const brkGo = brkWant && !held && !!carrier && carrier.teamId===poss && roleOf(carrier)!=='GK' && (1 - bAx) > 0.22 && (1 - bAx) < 0.6 && stop.second - t >= 15.5;
          if (brkGo) while (stop.second - 16 - t > 2.6){ const d0 = attackDir(p, poss, t); passFrom(poss, d0, receiverFor(poss, clampAx(bAx + r(-0.04, 0.03)), clampY(bY + r(-0.2, 0.2)), null), Math.round(t*10)/10, Math.min(1.8, Math.max(1.1, stop.second - 16 - t - 1.5))); t = lastArrival + CONTROL_BEAT; }
          t = winBack(stop.a.s.teamId, t);
          if (brkGo && carrier && roleOf(carrier)!=='GK' && bAx > 0.12 && bAx < 0.7 && stop.second - t >= 9.4 && stop.second - t <= 15.6){ const te = events[events.length - 1];
            if (te && te.type===EV.TACKLE){ brk = true; te.psg = 'counter'; te.text = carrier.name + ' wins it, and ' + teamName(p, poss) + ' break!'; } }
        }
        if (!carrier || carrier.teamId!==poss) carrier = nearest(poss, bAx, bY, bAx, bY, null, false);
        // (the passport's break, where the leaning play before it did not set one up: the scoring side keeps the ball, a pass at a
        // time, until a quarter of a minute before the goal, and then goes forward as it did)
        if (QP && pp && pp.brk && !brk){
          if (cornerPending && carrier){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.84, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }
          while (stop.second - 13 - t > STYLE.KEEP){ const d0 = attackDir(p, poss, t); passFrom(poss, d0, receiverFor(poss, clampAx(bAx + r(-0.05, 0.04)), clampY(bY + r(-0.22, 0.22)), null), Math.round(t*10)/10, 1.8); t = lastArrival + CONTROL_BEAT; }
          brk = true; }
        stop.a.brk = brk;
        // leaning: the build-up begins on the second it always began (its passport), which can be some seconds after the leaning
        // play before it has finished. The scoring side keeps the ball until then, a pass at a time, rather than standing on it
        if (pp && !pp.brk && !cornerPending && !brk) while (pp.from - t > STYLE.KEEP){ const d0 = attackDir(p, poss, t); passFrom(poss, d0, receiverFor(poss, clampAx(bAx + r(-0.05, 0.04)), clampY(bY + r(-0.22, 0.22)), null), Math.round(t*10)/10, 1.8); t = lastArrival + CONTROL_BEAT; }
        t = spell(brk? t : (pp && !pp.brk)? Math.max(t, pp.from) : Math.max(t, stop.second - Math.min(24, buildUp)), stop.second, stop.a);   // (Stage Q, Q-b2: a goal that was a break when the passports were made and is not one now has the build-up it always had, from where the ball is)
        ai++;
        const ge = (DBON && stop.a.consult)? events.filter(e => e.type===EV.GOAL).pop() : null;
        if (ge && t + 13 + CONS + 2 < end && !breaks.some(b=>b.second>=t && b.second<t+13+CONS+2)){
          // Stage D, D-b: the record's goal, confirmed after the defenders protest and the referee asks his linesman; then the kick-off.
          // (D-b closeout, after John's review: it goes on the scoreboard at the decision, once, and nothing gives it away before)
          const d = stop.a.consult, cfrom = Math.round((ge.matchSecond + 5.2)*10)/10, place = { x: ge.to? ge.to.x : (attackDir(p, ge.teamId, ge.matchSecond)===1? 1 : 0), y: 0.5 };
          const decideAt = consultAt('goal', cfrom, place, d, 'The defenders are claiming offside, and the referee goes over to his linesman...', other(ge.teamId));
          const sc0 = byId[d.playerId];
          official(EV.DECISION, decideAt, { subject: 'goal', decision: 'stands', teamId: ge.teamId, playerId: d.playerId, recordId: d.eventId, consulted: true, text: 'The flag stays down: the goal stands! ' + (sc0? sc0.name + ' has scored.' : '') });
          // (after John's review: nothing gives the goal away before the decision: the scoreboard, the goal note, the celebration and the
          // commentary all wait for it, and it counts once, from then)
          ge.consult = { from: cfrom, decideAt }; ge.confirmAt = decideAt; ge.text = 'It\'s in the net... but the defenders are appealing!';
          t = Math.round((decideAt + 6)*10)/10; kickOff(t, poss, EV.KICK_OFF); }
        else if (t + 12 < end && !breaks.some(b=>b.second>=t && b.second<t+12)){ t += 11; kickOff(t, poss, EV.KICK_OFF); }   // time to celebrate
      } else if (stop.kind==='card' && DBON && stop.a.dr && stop.a.dr.kind==='red' && stageRedConsult(stop, stop.a.dr)!==null){
        // Stage D, D-b: (staged above) the red card after the linesman saw it behind the referee's back
        stopKind = 'card'; t = Math.max(t, stop.second + 6); ai++;
      } else if (stop.kind==='card'){
        // the foul happens where the offender is, so play stops early enough for the ball to get to his part of the
        // pitch (and for the referee to get there too: he covers about five metres a second)
        // (Stage D, D-b: before a red card the record has a confrontation for, the foul comes some eight seconds sooner, for it)
        const cf = (DBON && stop.a.dr && stop.a.dr.kind==='confrontation' && byId[stop.a.dr.otherId] && !sentOff.has(stop.a.dr.otherId) && !offNow.has(stop.a.dr.otherId))? stop.a.dr : null, S2 = stop.second - (cf? 8 : 0);
        const offender = stop.a.c.playerId? byId[stop.a.c.playerId] : null;
        const offTeamPoss = poss===stop.a.c.teamId;
        // Stage B2 (John's observation of 5 December 2026: a goalkeeper booked for a foul in his own area, and a free kick
        // given there). A foul by the defending side inside its own penalty area is a penalty, and the record has every
        // penalty. So the foul a booking is shown for is never inside that area: it is drawn just outside it (a goalkeeper
        // has come out of his area to make it).
        const outOfArea = (ax, y) => (B2ON && ax > AREA_AX - 0.012 && Math.abs(y - 0.5) < AREA_HALF_Y + 0.012)? { ax: AREA_AX - 0.02 - 0.05*(((MD.hashString(p.matchId + ':bk:' + stop.second) >>> 0) % 100)/100), y } : { ax, y };
        const zone = offender? (() => { const os = standing(offender, offTeamPoss? bAx : 1-bAx, bY); return outOfArea(clampAx(1 - os.x), clampY(os.y)); })() : null;   // in the victim side's frame
        const farNow = zone? Math.hypot((zone.ax - (offTeamPoss? 1-bAx : bAx))*PX, (zone.y - bY)*PY) : 0;
        const reserve = Math.max(6, Math.min(16, 5 + farNow/5)) + (offTeamPoss? 3.5 : 0);
        while (S2 - t > reserve + 4) t = spell(t, S2 - reserve, null);
        kickOffFirst();
        // a corner just awarded is taken short first: play cannot resume with a tackle at the flag
        if (cornerPending && carrier && S2 - t > 6){ const d0 = attackDir(p, poss, t); chanceId = cornerChance; passFrom(poss, d0, receiverFor(poss, 0.86, 0.5, null), t, 2); endChance(); t += 3; cornerPending = false; }
        // the offender fouls the player on the ball: when his own side has it, the other side wins it first (a tackle
        // where the ball is, so the man who takes over is seen to take it rather than kicking it from twelve metres away)
        if (poss===stop.a.c.teamId){
          if (restartHeld && carrier && roleOf(carrier)==='GK') t = winBack(other(poss), t);
          else if (QB2 && carrier && (roleOf(carrier)==='GK' || (bAx < 0.17 && Math.abs(bY - 0.5) < 0.31))){
            // (Stage Q, Q-b2: the goalkeeper has just held a shot, and the ball is his side's in its own penalty area with no time
            // for him to roll it out. Nobody wins it from them there, with the foul then drawn outside the area fifteen metres
            // away a second and a half later: it is kicked long, and the other side wins the header in midfield. One match in
            // some seven hundred; the highlights suite's teleport check found it.)
            const d0 = attackDir(p, poss, t), tgt = { ax: clampAx(r(0.42, 0.56)), y: clampY(0.5 + r(-0.3, 0.3)) }, opp = nearest(other(poss), 1 - tgt.ax, tgt.y, 1 - tgt.ax, tgt.y, null, true);
            const launch = Math.round((t + 0.3)*10)/10, dur = Math.round(Math.max(1.9, Math.min(2.6, Math.hypot((tgt.ax - bAx)*PX, (tgt.y - bY)*PY)/21))*10)/10;
            illus(EV.INTERCEPTION, Math.ceil(launch + dur), { teamId: poss, playerId: carrier.id, toPlayerId: opp? opp.id : null, from: toAbs(d0, bAx, bY), to: toAbs(d0, tgt.ax, tgt.y), duration: dur, text: opp? opp.name+' wins the header from the long kick.' : null });
            turnoverTo(tgt.ax, tgt.y, opp); t = Math.ceil(launch + dur) + 0.2;   // (he is caught as he brings it down)
          } else {
            const at = toAbs(attackDir(p, poss, t), bAx, bY);
            const opp = defenderNearAt(other(poss), bAx, bY, at, Math.round(t)+2);
            illus(EV.TACKLE, Math.round(t)+2, { teamId: other(poss), playerId: opp? opp.id : null, at, text: opp? (opp.name+' wins it back.') : null });
            t = Math.round(t)+3.5; poss = other(poss); bAx = 1-bAx; carrier = opp;
          }
        }
        if (offender && !sentOff.has(offender.id) && S2 - t >= 5){
          const os = standing(offender, 1-bAx, bY);                                    // where he stands, in his own team's frame
          const want0 = outOfArea(clampAx(1 - os.x + r(-0.02, 0.02)), clampY(os.y + r(-0.04, 0.04))); const wantAx = want0.ax, wantY = want0.y;
          const far = Math.hypot((wantAx - bAx)*PX, (wantY - bY)*PY);
          if (far > 3){
            const d0 = attackDir(p, poss, t); const rcv = receiverFor(poss, wantAx, wantY, null);
            // played at once; the man who gets it then runs at the offender until he is brought down
            if (rcv.pl.id!==(carrier? carrier.id : null)){ const dur = Math.max(1.0, Math.min(2.6, far/14)); if (t + dur <= S2 - 4){ t = passFrom(poss, d0, rcv, t, dur) + 0.6; const towards = { ax: clampAx(bAx + (wantAx - bAx)*0.5), y: clampY(bY + (wantY - bY)*0.5) }; t = Math.max(t, carryTo(towards.ax, towards.y, Math.max(t, S2 - 2 - 4), S2 - 2.2)); } }
          }
        }
        { const out = outOfArea(bAx, bY); if (out.ax!==bAx){ const back = carryTo(out.ax, out.y, t, S2 - 2.2); bAx = out.ax; bY = out.y; t = Math.max(t, Math.min(back, S2 - 2.2)); } }   // the man with the ball had run on into the area: he is caught before it
        const victim = carrier;
        // (Stage D, D-b, after John's review: the foul fits the card: a reckless lunge for a straight red, a trip or a pull for a booking or
        // a second booking. As many lines each, so the draws are as before)
        const bookable = DBON && (stop.a.c.card==='yellow' || secondYellow(stop.a.c)), serious = DBON && stop.a.c.card==='red' && !bookable;
        const foulLines = bookable? [' trips ', ' clips the heels of ', ' pulls back ', ' catches '] : serious? [' lunges in two-footed on ', ' goes right through the back of ', ' scythes down ', ' clatters into '] : [' brings down ', ' goes through the back of ', ' catches ', ' clatters into '];
        const foulEv = illus(EV.FOUL, Math.max(t, S2-2), Object.assign({ teamId: stop.a.c.teamId, playerId: stop.a.c.playerId, at: toAbs(attackDir(p, poss, S2), bAx, bY), text: stop.a.c.playerName + foulLines[ri(0, foulLines.length-1)] + (victim? victim.name : 'his man') + '.' }, bookable? { mild: true } : serious? { serious: true } : {}));
        // (Stage Q, Q-d4, Q68: the card comes after its foul. Its second is the record's stop, as it was, unless play resumed so shortly before
        // it, at the start of a half or after a substitution, that the foul could only be drawn later: then a second after the foul, or three
        // when a confrontation comes between. The record's card, its man and its minute are untouched. Like every correction since 1.7.1 it is off
        // with the drawing switches off, where test-style.js holds the timelines to the 1.7.1 builder's.)
        const cs = B2ON? Math.max(stop.second, Math.round((foulEv.matchSecond + (cf? 3 : 1))*10)/10) : stop.second;
        // Stage D, D-b: the record's confrontation before the red card: the man it names squares up to the offender, team-mates of both
        // sides arrive, the referee steps between them; then the record's card, at its own second
        if (cf){ const b = byId[cf.otherId], f0 = foulEv.matchSecond;
          official(EV.CONFRONTATION, Math.round((f0 + 0.9)*10)/10, { teamId: stop.a.c.teamId, playerId: stop.a.c.playerId, otherId: b.id, victimId: victim? victim.id : null, minute: cf.minute, recordId: cf.eventId, second: !!cf.second, at: foulEv.at, startAt: Math.round((f0 + 0.9)*10)/10, until: Math.round((cs - 0.6)*10)/10,
            text: b.name + ' squares up to ' + stop.a.c.playerName + ', and players from both sides pile in. The referee steps between them.' }); }
        cardAt(stop.a.c, cs); t = cs + 4; ai++;
        // (Stage Q, Q-b2, passage 1: a booking for a foul within reach of the box: its free kick is delivered into the box, and the
        // foul, the card and what comes of the kick are one passage. It ends well before whatever the record has next.)
        if (QP && stop.a.c.card==='yellow' && !cf && poss!==stop.a.c.teamId && fkReach()){ const nx = nextStop(), nxAt = nx? nx.second : end, kickAt = cs + 6.5, rq = qrng('fc', stop.second);
          if (kickAt + 9 <= nxAt - 30 && appetiteNow(stop.second) > 0 && rq() < QB2_STYLE.FK_CARD){ const d0 = attackDir(p, poss, kickAt), id = beginChance(); foulEv.chanceId = id; hardStop = nxAt; stopKind = nx? nx.kind : null;
            const back = deliverFreeKick(poss, d0, foulEv, kickAt, nxAt - 14); endChance(); if (back!==null) t = Math.max(t, back); } }
      } else {
        while (stop.second - t > 8) t = spell(t, stop.second - 2, null);
        t = stop.second;
        if (stop.kind==='half'){ official(EV.HALF_TIME, t, { text: 'Half-time.' }); if (PART!==1) kickOff(t, A, EV.SECOND_HALF); }
        else if (stop.kind==='ft'){ official(EV.FULL_TIME, t, { text: fullTimeText(p) }); if (p.official.extra) kickOff(t, H, EV.ET_START); }
        else if (stop.kind==='ethalf'){ official(EV.ET_HALF, t, { text: 'Half-time in extra time.' }); kickOff(t, A, EV.ET_START); }
        else if (stop.kind==='etend'){ official(EV.ET_END, t, { text: p.official.extra==='pens'? 'Still level. Penalties.' : 'The final whistle in extra time.' }); }
      }
    }
    if (p.official.extra==='pens'){
      official(EV.PENALTIES, end, { text: 'A penalty shoot-out decides it.' });
      const so = (B3ON && STYLE.b4!==false)? p.official.shootOut : null;
      const okSO = so && so.kicks && so.kicks.length && so.kicks.every(k => byId[k.takerId]) && (so.score[0] > so.score[1]? p.teams.home.id : p.teams.away.id)===p.official.penaltiesWinnerTeamId;
      if (okSO){ const last = stageShootOut(so, end); official(EV.SHOOTOUT_RESULT, last, { teamId: p.official.penaltiesWinnerTeamId, score: so.score.slice(), text: teamName(p, p.official.penaltiesWinnerTeamId)+' win '+Math.max(so.score[0], so.score[1])+'-'+Math.min(so.score[0], so.score[1])+' on penalties.' }); }
      else official(EV.SHOOTOUT_RESULT, end+1, { teamId: p.official.penaltiesWinnerTeamId, text: teamName(p, p.official.penaltiesWinnerTeamId)+' win on penalties.' });
    }
    // stable order: by second, then insertion order
    events.forEach((e,i)=>{ e._i = i; });
    events.sort((a,b)=>a.matchSecond-b.matchSecond || a._i-b._i);
    events.forEach(e=>{ delete e._i; });
    if (C2ON && STYLE.c2c!==false) finishes(p, events);
    if (C2ON && STYLE.c2d!==false) keepers(p, events);
    if (QP) events.passages = PSG;     // Stage Q, Q-b2: how many of each connected passage this match was given (not part of the events)
    events.overdrawn = overdrawn;     // stage B2: shots drawn beyond the recorded shots (not part of the events; the tests hold it to nought)
    return events;
  }

  // ---- stage C2c: how each shot is struck ----
  // For every shot of open play (not a free kick, a penalty or a shoot-out kick) the delivery is the ball that came to the shooter
  // (the event ending where the shot starts, within a second and a half before it is struck). From the delivery and the shot:
  //   headers   met low (a driven cross or pass, the ball at 0.5 to 0.75 m) within 13 m, now and then: a diving header; otherwise
  //             by how far the ball's line turns: under 25 degrees a flick on (the ball carries on past him), under 60 a glancing
  //             header off the side of the head, more a header proper
  //   volleys   a ball coming across him (70 degrees or more) within 16 m, now and then met high (1.45 to 1.75 m): an overhead
  //             kick, a bicycle kick when it comes from the goal side of him (115 degrees or more); otherwise a volley
  //   kicks     a chip for a man through on goal (a pass to him, 11 to 20 m out, in front of the goal) now and then, the keeper
  //             coming out to meet him (scene.js); struck with power from 24 m or more, and four times in ten from 16 to 24 m (a quarter of first-time shots from 12 to
  //             16 m); otherwise placed, side-foot, as most finishes are
  // A spectacular finish needs its circumstances; the share of them that become one is fixed, not "because we have not seen one".
  // At most two spectacular moments a match and one overhead kick. The development trigger (MD.devRare: Review actions, development
  // builds only) makes every shot whose circumstances allow that finish take it, so that it can be looked at; never in a release build.
  // the development trigger: in a development build only (MD.DEV_BUILD, set by the game where its version says so), for a friendly
  // that Review actions plays with the trigger on (its match id ends "-rare-<kind>"), or for a tool that asks (MD.DEV_RARE)
  MD.devRare = p => (MD.DEV_BUILD && (MD.DEV_RARE || ((/-rare-([a-z]+)$/.exec((p && p.matchId) || '') || [])[1]))) || null;
  function finishes(p, events){
    const PX = 105, PY = 68; const m = (a, b) => ({ x: (b.x - a.x)*PX, y: (b.y - a.y)*PY });
    const ang = (u, v) => { const lu = Math.hypot(u.x, u.y), lv = Math.hypot(v.x, v.y); if (lu < 0.5 || lv < 0.5) return null; return Math.acos(Math.max(-1, Math.min(1, (u.x*v.x + u.y*v.y)/(lu*lv))))*180/Math.PI; };
    const dev = MD.devRare(p), qb2 = stageQb2On(), qb3 = stageQb3On();
    // (Stage Q, Q-b3: the approved shares, and two overhead kicks where there was one. A match played in two halves, as one
    // with a half-time decision is, has the first half's count carried into the second, so that the limits are the match's:
    // until Q-b3 each half had limits of its own, and one such match in two hundred had three or four spectacular moments)
    const DIVE = qb3? STYLE.QB3.DIVE_HEAD : STYLE.DIVE_HEAD, BIKE = qb3? STYLE.QB3.BIKE : STYLE.BIKE, BIKE_GOAL = qb3? STYLE.QB3.BIKE_GOAL : STYLE.BIKE_GOAL, BIKES_MAX = qb3? STYLE.QB3.BIKES_MAX : 1;
    let spectacular = (qb3 && CARRY)? CARRY.spectacular : 0, bikes = (qb3 && CARRY)? CARRY.bikes : 0;
    for (let i = 0; i < events.length; i++){
      const S = events[i];
      if (!/^SHOT_(SAVED|WIDE|BLOCKED|POST)$|^GOAL$/.test(S.type) || !S.from || !S.to || S.fk || S.setPiece || S.pen) continue;
      const tech = S.technique; if (tech!=='header' && tech!=='volley' && tech!=='kick' && tech!=='first-time') continue;
      const launch = S.matchSecond - (S.duration||0);
      let D = null; for (let j = i - 1; j >= 0; j--){ const e = events[j]; if (e.matchSecond < launch - 1.5) break; if (e.to && e.matchSecond <= launch + 0.05 && Math.hypot((e.to.x - S.from.x)*PX, (e.to.y - S.from.y)*PY) < 1.5){ D = e; break; } }
      const dir = attackDir(p, S.teamId, launch), goal = { x: dir===1? 1 : 0, y: 0.5 };
      const dist = Math.hypot((goal.x - S.from.x)*PX, (goal.y - S.from.y)*PY);
      const turn = D && D.from? ang(m(D.from, S.from), m(S.from, S.to)) : null;
      const rng = MD.seededRandom(MD.hashString(p.matchId + ':c2c:' + S.id));
      const aerial = D && (D.type===EV.CROSS || D.type===EV.PASS || D.type===EV.CLEARANCE || D.type===EV.DEFLECTION);
      const room = spectacular < STYLE.SPECTACULAR_MAX;
      if (tech==='header'){
        // (Stage Q, Q-b2: a free kick swung into the area, a corner sent deep beyond the far post and a ball flicked on by a head are
        // lofted balls, and nobody dives to head one of those: the diving header keeps to the low driven ball it was made for, and
        // to its frequency, about one match in eight to ten. Those deliveries exist only with Q-b2 on)
        const can = room && aerial && (D.type===EV.CROSS || D.type===EV.PASS) && dist <= 13 && !(D.setPiece==='fkd' || D.flick || D.psg==='corner-far');
        if (can && (dev==='diving' || rng() < DIVE)){ const z = (0.5 + 0.25*rng())/3; S.from = Object.assign({}, S.from, { z }); D.to = Object.assign({}, D.to, { z }); D.low = true; S.finish = 'diving'; spectacular++; continue; }
        S.finish = turn!==null && turn < 25? 'flick' : turn!==null && turn < 60? 'glance' : 'header'; continue;
      }
      if (tech==='volley'){
        const can = room && bikes < BIKES_MAX && aerial && dist <= 16 && turn!==null && turn >= 70;
        if (can && (dev==='bicycle' || rng() < BIKE*(S.type===EV.GOAL? BIKE_GOAL : 1))){ const z = (1.45 + 0.3*rng())/3; S.from = Object.assign({}, S.from, { z }); D.to = Object.assign({}, D.to, { z }); S.finish = turn >= 115? 'bicycle' : 'overhead'; spectacular++; bikes++; continue; }
        S.finish = 'volley'; continue;
      }
      // a man through on goal with the keeper coming out lifts it over him: the keeper's run out is drawn in the scene (scene.js)
      // (Stage Q, Q-b2: and in front of the goal enough that the keeper, who comes out along the line to him, is four metres and
      // more off his goal line when it is struck. A man 12 m out but 9 m to one side had the keeper come 6 m towards him and only
      // 3.9 m off his line: a case the rule allowed and no sample had drawn until the new build-ups to goals. With Q-b2 off, as it was)
      const through = D && D.type===EV.PASS && dist >= 11 && dist <= 20 && Math.abs(S.from.y - 0.5)*PY < 12 && (S.type===EV.GOAL || (S.type===EV.SHOT_WIDE && (S.miss==='over' || S.miss==='wide')) || (S.type===EV.SHOT_POST && S.woodwork==='bar'))
        && (!qb2 || Math.min(6, dist - 5)*Math.abs(goal.x - S.from.x)*PX/dist >= 4.6);
      const ch = rng(); if (through && (dev==='chip' || ch < STYLE.CHIP)){ S.finish = 'chip'; continue; }
      const pw = rng(); S.finish = dist >= 24? 'powerful' : dist >= 16? (pw < 0.4? 'powerful' : 'placed') : (tech==='first-time' && dist >= 12 && pw < 0.25)? 'powerful' : 'placed';
    }
    events.spectacular = spectacular; events.bikes = bikes;
  }
  let CARRY = null;   // (Stage Q, Q-b3: what the first half of a match played in two halves had, while its second half is built)

  // ---- stage C2d: goalkeeping (John, 7 December 2026, 10:08). How each keeper's save or claim is made, from what is around it:
  // the height and line of the ball, how hard it was struck and from where, the men in front of him. Presentation only: every save
  // stays a save, at the same second, by the same keeper, from the same shot, and whatever followed it (a corner, a rebound, the
  // keeper with the ball) follows it still. Each choice draws from numbers of its own (the match and the event), so nothing else
  // in the match moves; a spectacular save needs its circumstances, and shares the match's limit with the C2c finishes.
  //   a parry behind     over the bar when the ball was coming in high (1.5 m or more): his fingertips push it over, a leap
  //                      back with the arm at full stretch (spectacular); otherwise round the post: the ball is met by the post,
  //                      at full stretch from close in (spectacular), with the shorter dive and a push from further out
  //   a parry back out   a ball at his head or above straight at him is punched away with both fists
  //   a catch            a man through on goal with the ball at his feet, close in: he comes out and smothers it at his feet
  //   a claim            a cross into a crowded box (a corner or a long throw), driven in, or met well off his line: punched clear,
  //                      to the team-mate he would have rolled it to (otherwise he catches it, as before)
  //   a second save      within a few seconds of a parry, by the same keeper: he scrambles up and across to it (spectacular)
  const KEEP = { TIP_HIGH: 0.5, TIP_FULL_DIST: 20, FIST_Z: 0.53, FIST_Y: 1.3, SMOTHER_DIST: 13, SMOTHER_Y: 10, SMOTHER_P: 0.75,
    PUNCH_BASE: 0.2, PUNCH_CROWD: 0.4, PUNCH_DRIVEN: 0.2, PUNCH_OUT: 0.15, PUNCH_MIN: 9, SCRAMBLE_GAP: 4 };
  STYLE.KEEPER = KEEP;   // (not STYLE.KEEP, which is the build-up's own)
  function keepers(p, events){
    const PX = 105, PY = 68; const nameOf = id => { const pl = p.players.find(q => q.id===id); return pl? pl.name : 'The keeper'; };
    const dev = MD.devRare(p); let spectacular = events.spectacular||0; const room = () => spectacular < STYLE.SPECTACULAR_MAX;
    let moved = false; const kinds = {};
    for (let i = 0; i < events.length; i++){
      const S = events[i]; const rng = MD.seededRandom(MD.hashString(p.matchId + ':c2d:' + (S.id||i)));
      if (S.type===EV.SHOT_SAVED && S.keeperId && S.from && S.to && !S.setPiece){
        const goalX = S.to.x > 0.5? 1 : 0, dist = Math.hypot((goalX - S.from.x)*PX, (0.5 - S.from.y)*PY), launch = S.matchSecond - (S.duration||0);
        // the ball that came off him: behind for a corner, or back out into the box
        let N = null; for (let j = i + 1; j < events.length && events[j].matchSecond <= S.matchSecond + 8; j++){ const e = events[j]; if (e.type===EV.DEFLECTION && e.from && Math.hypot((e.from.x - S.to.x)*PX, (e.from.y - S.to.y)*PY) < 1){ N = e; break; } }
        const behind = !!(N && N.to && (N.to.x < 0.012 || N.to.x > 0.988));
        // a second save within a few seconds of his first: he scrambles up and across to it
        let P = null; for (let j = i - 1; j >= 0 && events[j].matchSecond >= S.matchSecond - KEEP.SCRAMBLE_GAP; j--){ const e = events[j]; if (e.type===EV.SHOT_SAVED && e.keeperId===S.keeperId && e.save==='parry'){ P = e; break; } }
        if (P && (room() || dev==='scramble')){ S.scramble = true; S.spectacular = true; spectacular++; kinds.scramble = (kinds.scramble||0) + 1; }
        if (S.save==='parry' && behind && N.matchSecond - (N.duration||0) > S.matchSecond + 0.6) continue;   // (turned behind but drawn leaving him only later: left as it was)
        if (S.save==='parry' && behind){
          const zm = (S.to.z||0)*3;
          if ((S.to.z||0) >= KEEP.TIP_HIGH || dev==='tipover'){
            if (room() || dev==='tipover'){ S.gk = 'tipover'; S.to = Object.assign({}, S.to, { z: (2.2 + 0.15*rng())/3 }); N.from = Object.assign({}, S.to); N.tip = 'over'; if (!S.spectacular){ S.spectacular = true; spectacular++; }
              // (Stage Q, Q-b2, Q2: tipped over the bar, the ball goes over the bar where he tips it, not round to a point wide of the post)
              if (N.out==='goal'){ const lz = N.matchSecond - (N.duration||0); N.to = { x: N.to.x > 0.5? 0.999 : 0.001, y: Math.max(0.5 - POST_Y*0.8, Math.min(0.5 + POST_Y*0.8, S.to.y)), z: 0.95 }; N.duration = 0.3; N.matchSecond = Math.round((lz + 0.3)*10)/10; N.over = true; moved = true; } }
          } else {
            // round the post: the ball is met at the post on the side it went behind
            const side = (S.to.y - 0.5) || (N.to.y - 0.5) || 1, y = 0.5 + Math.sign(side)*(2.9 + 0.45*rng())/PY, z = Math.max(0.1, Math.min(0.55, zm/3 + (rng() - 0.5)*0.1));
            S.to = Object.assign({}, S.to, { y, z }); N.from = Object.assign({}, S.to); N.tip = 'post'; S.gk = 'tippost';
            if (dist <= KEEP.TIP_FULL_DIST && (room() || dev==='tippost') && !S.spectacular){ S.full = true; S.spectacular = true; spectacular++; }
          }
          if (S.gk){ kinds[S.gk] = (kinds[S.gk]||0) + 1;
            // off his fingertips the ball goes at once (over the bar it rises over it and drops behind the goal, then runs on to the
            // flag, scene.js), rather than hanging by his hand; it reaches the flag when it always did, so the corner is as it was
            N.duration = Math.round((N.matchSecond - S.matchSecond - 0.02)*100)/100; }
          continue;
        }
        if (S.save==='parry' && !behind && (S.to.z||0) >= KEEP.FIST_Z && Math.abs(S.to.y - 0.5)*PY <= KEEP.FIST_Y){ S.gk = 'fist'; S.to = Object.assign({}, S.to, { z: (2.0 + 0.15*rng())/3 }); if (N) N.from = Object.assign({}, S.to); kinds.fist = (kinds.fist||0) + 1; continue; }   // (met with his fists above his head)
        if (S.save==='catch' && (S.technique==='kick' || S.technique==='first-time') && dist <= KEEP.SMOTHER_DIST && Math.abs(S.from.y - 0.5)*PY <= KEEP.SMOTHER_Y){
          // through on goal: a pass to his feet, or the ball carried in, with no cross or header before it
          let D = null; for (let j = i - 1; j >= 0 && events[j].matchSecond >= launch - 1.5; j--){ const e = events[j]; if (e.to && Math.hypot((e.to.x - S.from.x)*PX, (e.to.y - S.from.y)*PY) < 1.5){ D = e; break; } }
          const through = !D || D.type===EV.PASS || D.type===EV.RUN || D.type===EV.INTERCEPTION;
          if (through && (dev==='smother' || rng() < KEEP.SMOTHER_P)){
            const ux = (goalX - S.from.x)*PX, uy = (0.5 - S.from.y)*PY, ul = Math.hypot(ux, uy) || 1, at = 1.3 + 0.4*rng();
            S.to = { x: S.from.x + ux/ul*at/PX, y: S.from.y + uy/ul*at/PY, z: 0.04/3 }; S.duration = 0.18; S.gk = 'smother'; S.text = nameOf(S.keeperId) + ' is out to smother it at his feet!';
            kinds.smother = (kinds.smother||0) + 1;
          }
        }
        continue;
      }
      // a claim: the keeper comes for a cross (the next event is his roll-out to a team-mate)
      if (S.type===EV.CROSS && S.catch && S.toPlayerId && S.to && S.from){
        const R = events.slice(i + 1, i + 4).find(e => e.type===EV.PASS && e.playerId===S.toPlayerId && e.from && e.to);
        if (!R) continue;
        let crowded = S.technique==='throw'; for (let j = i - 1; j >= 0 && events[j].matchSecond >= S.matchSecond - 9; j--) if (events[j].type===EV.CORNER){ crowded = true; break; }
        const len = Math.hypot((S.to.x - S.from.x)*PX, (S.to.y - S.from.y)*PY), driven = len/Math.max(0.3, S.duration||1) >= 17;
        const goalX = S.to.x > 0.5? 1 : 0, offLine = Math.abs(goalX - S.to.x)*PX >= 4.5;
        const pr = Math.min(0.85, KEEP.PUNCH_BASE + (crowded? KEEP.PUNCH_CROWD : 0) + (driven? KEEP.PUNCH_DRIVEN : 0) + (offLine? KEEP.PUNCH_OUT : 0));
        const far = Math.hypot((R.to.x - S.to.x)*PX, (R.to.y - S.to.y)*PY);
        if (far < KEEP.PUNCH_MIN || !(dev==='punch' || rng() < pr)) continue;
        const z = (2.3 + 0.15*rng())/3, from = Object.assign({}, S.to, { z }), dur = Math.max(0.8, Math.min(1.4, far/17));
        S.to = from; S.catch = false; S.punch = true; S.say = (S.say||'').replace(/claimed by ([^.]+)\./, '$1 comes for it...');
        R.type = EV.CLEARANCE; R.technique = 'punch'; R.from = from; R.duration = Math.round(dur*100)/100; R.matchSecond = Math.round((S.matchSecond + 0.02 + dur)*100)/100;
        R.say = nameOf(R.playerId) + ' punches it clear.'; R.text = null; R.punch = true; moved = true; kinds.punch = (kinds.punch||0) + 1;
      }
    }
    if (moved){ events.forEach((e, i) => { e._i = i; }); events.sort((a, b) => a.matchSecond - b.matchSecond || a._i - b._i); events.forEach(e => { delete e._i; }); }
    events.spectacular = spectacular; events.keeping = kinds;
  }

  // Returns a new frozen presentation with events attached (the input is not modified).
  // Stage S, S-d: a match with the substitution rules on is its two halves, each built on its own (capture.js): the first from the
  // first-half record alone, as it was watched at half-time; the second from the restart. Put end to end; the second half's event and
  // chance names are kept apart from the first's.
  function stitched(p){
    const [h1, h2] = p.subs.halves, a = build(h1);
    CARRY = stageQb3On()? { spectacular: a.spectacular||0, bikes: a.bikes||0 } : null; let b; try { b = build(h2); } finally { CARRY = null; }
    const re = (v, k) => v===undefined || v===null? v : String(v).replace(/^(ev|ch)-/, '$12-');
    const b2 = b.map(e => { const o = Object.assign({}, e, { id: re(e.id) }); if (e.chanceId!==undefined) o.chanceId = re(e.chanceId); return o; });
    const out = a.concat(b2); out.overdrawn = (a.overdrawn||0) + (b.overdrawn||0);
    if (a.passages || b.passages){ out.passages = {}; for (const k of Object.keys(a.passages || b.passages)) out.passages[k] = ((a.passages||{})[k]||0) + ((b.passages||{})[k]||0); }   // (Stage Q, Q-b2)
    return out; }
  function withTimeline(p){
    const events = (p.subs && p.subs.halves && STYLE.subs!==false)? stitched(p) : build(p);   // one argument: the second is build's own, for its first pass
    const out = Object.assign({}, p, { events: Object.freeze(events) });
    const v = MD.validate(out);
    if (!v.ok) throw new Error('matchday timeline invalid: '+v.errors.join('; '));
    return Object.freeze(out);
  }

  MD.buildTimeline = p => (p.subs && p.subs.halves && STYLE.subs!==false)? stitched(p) : build(p); MD.STYLE = STYLE; MD.stageDOn = stageDOn; MD.stageDbOn = stageDbOn; MD.stageQb2On = stageQb2On; MD.stageQb3On = stageQb3On; MD.stageQb4On = stageQb4On; MD.timelineLeans = leans; MD.withTimeline = withTimeline; MD.attackDir = attackDir; MD.teamName = teamName;
  MD.TIMELINE_GEOMETRY = { POST_Y, BAR_Z, HEAD_Z, VOLLEY_Z };
})(typeof window!=='undefined'? window : globalThis);
