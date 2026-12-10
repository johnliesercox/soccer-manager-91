// ============================================================================
//  Matchday: schema
//  The MatchPresentation contract shared by the capture adapter, the timeline
//  builder, the scene model and every renderer. Versioned; validate() is the
//  gate every presentation passes before it is shown.
//
//  Coordinates: x and y are normalised 0..1 over the pitch. x runs along the
//  length of the pitch, y across it. In the FIRST HALF the home side attacks
//  towards x = 1 (left to right). At half-time the sides swap ends: the scene
//  model mirrors positions (x -> 1 - x) for the second half and extra time, so
//  events always store the direction they were played in, and renderers never
//  need to know which half it is. z is an optional elevation channel (0..1,
//  ground to high ball) reserved for later renderers.
// ============================================================================
(function(root){
  const MD = (root.Matchday = root.Matchday || {});
  const SCHEMA_VERSION = 1;

  // Event types. provenance is 'official' (from the game's authoritative
  // record) or 'illustrative' (choreography invented by the timeline builder;
  // it never changes a score or a statistic).
  const EVENT = {
    KICK_OFF:'KICK_OFF', HALF_TIME:'HALF_TIME', SECOND_HALF:'SECOND_HALF', FULL_TIME:'FULL_TIME',
    ET_START:'ET_START', ET_HALF:'ET_HALF', ET_END:'ET_END', PENALTIES:'PENALTIES', SHOOTOUT_RESULT:'SHOOTOUT_RESULT',
    GOAL:'GOAL', CARD:'CARD', SENT_OFF:'SENT_OFF',
    PASS:'PASS', RUN:'RUN', TACKLE:'TACKLE', SHOT_SAVED:'SHOT_SAVED', SHOT_WIDE:'SHOT_WIDE', SHOT_BLOCKED:'SHOT_BLOCKED', CORNER:'CORNER', CLEARANCE:'CLEARANCE', FOUL:'FOUL', GOAL_KICK:'GOAL_KICK', DEFLECTION:'DEFLECTION',
    CROSS:'CROSS', SHOT_POST:'SHOT_POST', INTERCEPTION:'INTERCEPTION',
    FREE_KICK:'FREE_KICK',     // stage B2: a direct free kick is given (the ball is placed, the wall forms); the kick itself is a GOAL or a SHOT_ event with setPiece 'fk'
    PENALTY:'PENALTY',         // stage B3: a penalty is given (the referee points to the spot); the kick itself is a GOAL or a SHOT_ event with setPiece 'pen'
    THROW_IN:'THROW_IN',       // stage C2b: a throw-in (illustrative): { at (where it went out, on the line), ballAt, collect, release, long, outcome }; the throw itself is a PASS (routine) or a CROSS (long) with technique 'throw'
    TAKE_ON:'TAKE_ON',         // stage C1: the man on the ball runs at a defender, who backs off and jockeys; outcome 'beat' (he cuts past and goes on), 'held' (he turns back and plays it backwards or square) or 'tackled' (with the TACKLE that follows). Presentation only: never in the record
    STOPPAGE:'STOPPAGE', SUBSTITUTION:'SUBSTITUTION', INJURY:'INJURY',   // Stage S, S-d (a match with the substitution rules on): play stops { at (the ball), until, carrierId }; a change { playerId (off), onId, minute, why, offAt, onAt }; a man injured { playerId, minute, at, leaves, until }
    OFFSIDE:'OFFSIDE', NO_GOAL:'NO_GOAL',   // Stage D, D-a (official.incidents), both at the referee's whistle (whistleAt): a man caught offside { playerId, passerId, teamId (his side), minute, how, trap, recordId, stood (where he stood as the ball was played), line (the second-last defender's line, pitch x), recv (where the ball reached him), playedAt, runFrom, arriveAt, flagAt, whistleAt, restartAt, spot (the indirect free kick), takerId, fk (a free kick it came from) }; a goal disallowed { the same, and reason 'offside' | 'foul' (on the goalkeeper, keeperId; then no flag), from, to, duration, technique, strikeAt, intoNet (the ball in the net: never a GOAL or a shot) }
    CONSULT:'CONSULT', DECISION:'DECISION', APPEAL:'APPEAL', CONFRONTATION:'CONFRONTATION', OFF_BALL:'OFF_BALL',   // Stage D, D-b (official.drama), all official: the referee goes to ask his linesman { subject 'penalty' | 'red' | 'goal' | 'nogoal' | 'appeal', teamId (the side that goes after him), playerId, minute, recordId, startAt, talkAt, decideAt, meet (where they meet: x, and y 0 or 1, the linesman's touchline), line (0 or 1, which linesman), where (where it happened: not where the ball is) }; a decision announced after a consultation or an appeal { subject, decision 'stands' | 'playon', teamId, playerId }; a penalty appeal turned down { teamId, playerId (the man who went down), defenderId, at, fallAt, consulted }; a confrontation before a red card { teamId (the side of the man sent off), playerId (him), otherId (who squared up to him), victimId, at, startAt, until }; an offence behind the referee's back that the linesman saw { teamId, playerId (the offender), victimId, where (away from the ball), flagFrom, whistleAt, ballAt, holderId, fk: { spot, takerId, at } }. Never a goal, a card, a penalty or a shot: those stay the record's own events
    SHOOTOUT_KICK:'SHOOTOUT_KICK', SHOOTOUT_SHOT:'SHOOTOUT_SHOT', SHOOTOUT_BALL:'SHOOTOUT_BALL',   // stage B4: a shoot-out's taker walks forward, his kick, the ball brought back (never a goal or a shot of the match)
  };
  // Illustrative detail carried on events (all optional, all presentation only; none of it changes a result):
  //   technique: 'kick' | 'first-time' | 'volley' | 'header'   how a pass, cross, shot, goal or clearance is struck
  //   from.z / to.z: height on the 0..1 channel (about three metres) where the ball leaves or is met
  //   SHOT_SAVED.save: 'catch' | 'parry'      SHOT_WIDE.miss: 'wide' | 'over'      SHOT_POST.woodwork: 'post' | 'bar'
  //   SHOT_BLOCKED.slide, TACKLE.slide: a sliding block or tackle;  SHOT_BLOCKED.line: a goal-line clearance by blockerId
  //   CLEARANCE with from/to/duration: the ball is cleared in flight (headed when technique is 'header')
  //   chanceId: events that belong to one chance share it (the highlight picker frames the whole sequence)
  //   Stage B2, a direct free kick from the match's record (official.setPieces): FOUL.setPiece 'fk' (victimId, handball);
  //   FREE_KICK { at, playerId (the taker), kickAt, wall [ids], wallAt, distance, shown }; the kick: technique 'freekick',
  //   setPiece 'fk', fk { how 1 curled | 2 up and over and down | 3 driven, col 0 | 1 | 2 across the goal, high, dive, wall [ids] };
  //   SHOT_BLOCKED.wall: it struck the wall. shown false: an outcome left out of the highlights (wide, over, the wall).
  //   Stage B3, a penalty from the match's record: FOUL.setPiece 'pen' (victimId, handball, keeper: the goalkeeper gave it away);
  //   PENALTY { at (the spot), foulAt, playerId (the taker), kickAt, shown, pen { style 'placed' | 'driven' | 'dink', col, high, dive,
  //   outcome, run, tense, why, foulAt, foulT, wait } }; the kick: technique 'penalty', setPiece 'pen', and the same detail as fk.
  const TECHNIQUES = ['kick', 'first-time', 'volley', 'header', 'freekick', 'penalty', 'throw', 'punch'];   // 'punch' (stage C2d): a keeper's punched clearance, both fists   // 'throw' (stage C2b): a throw-in, from above the head   // 'freekick' (stage B2): struck from a placed ball after a run-up; 'penalty' (stage B3): from the spot
  const OFFICIAL_TYPES = new Set([EVENT.KICK_OFF, EVENT.HALF_TIME, EVENT.SECOND_HALF, EVENT.FULL_TIME, EVENT.ET_START, EVENT.ET_HALF, EVENT.ET_END, EVENT.PENALTIES, EVENT.SHOOTOUT_RESULT, EVENT.GOAL, EVENT.CARD, EVENT.SENT_OFF, EVENT.STOPPAGE, EVENT.SUBSTITUTION, EVENT.INJURY, EVENT.OFFSIDE, EVENT.NO_GOAL, EVENT.CONSULT, EVENT.DECISION, EVENT.APPEAL, EVENT.CONFRONTATION, EVENT.OFF_BALL]);   // (Stage D, D-b: the record's appeals, consultations and confrontations)

  // Periods in match seconds. Extra time is 2 x 15 minutes.
  const PERIODS = {
    regulation: { start: 0, half: 45*60, end: 90*60 },
    extraTime:  { start: 90*60, half: 105*60, end: 120*60 },
  };

  function isNum(v){ return typeof v==='number' && isFinite(v); }
  function inUnit(v){ return isNum(v) && v>=0 && v<=1; }

  // Validates a presentation. Returns { ok, errors }. Cheap enough to run on
  // every match; strict enough that a renderer can trust what it gets.
  function validate(p){
    const errors = [];
    const err = (m) => errors.push(m);
    if (!p || typeof p!=='object') return { ok:false, errors:['not an object'] };
    if (p.schemaVersion!==SCHEMA_VERSION) err('schemaVersion must be '+SCHEMA_VERSION);
    if (!p.matchId) err('matchId missing');
    if (!p.teams || !p.teams.home || !p.teams.away) err('teams.home and teams.away required');
    const teamIds = new Set(p.teams? [p.teams.home.id, p.teams.away.id] : []);
    if (teamIds.size!==2) err('team ids must be two distinct values');
    const playerIds = new Set();
    for (const pl of p.players||[]){
      if (!pl.id) err('player without id'); else if (playerIds.has(pl.id)) err('duplicate player id '+pl.id); else playerIds.add(pl.id);
      if (!teamIds.has(pl.teamId)) err('player '+pl.id+' has unknown team');
      if (!['GK','DEF','MID','FWD'].includes(pl.role)) err('player '+pl.id+' bad role');
    }
    const o = p.official;
    if (!o) err('official missing');
    else {
      if (!isNum(o.homeGoals) || !isNum(o.awayGoals)) err('official goals must be numbers');
      const h = (o.scorers||[]).filter(s=>s.teamId===p.teams.home.id).length, a = (o.scorers||[]).filter(s=>s.teamId===p.teams.away.id).length;
      if (h>o.homeGoals || a>o.awayGoals) err('more scorers than goals');
      for (const s of o.scorers||[]){
        if (!teamIds.has(s.teamId)) err('scorer with unknown team');
        if (s.playerId!==null && s.playerId!==undefined && !playerIds.has(s.playerId)) err('scorer '+s.playerId+' not in players');
        if (!isNum(s.minute) || s.minute<1 || s.minute>120) err('scorer minute out of range');
      }
      if (o.extra && !['aet','pens'].includes(o.extra)) err('official.extra must be aet, pens or null');
      if (o.extra==='pens' && !teamIds.has(o.penaltiesWinnerTeamId)) err('penalties need a winner team');
    }
    if (!p.period || !isNum(p.period.regulationMinutes)) err('period missing');
    if (!isNum(p.seed)) err('seed must be a number');
    if (p.events){
      const ids = new Set(); let last = -1;
      for (const e of p.events){
        if (!e.id) err('event without id'); else if (ids.has(e.id)) err('duplicate event id '+e.id); else ids.add(e.id);
        if (!EVENT[e.type]) err('unknown event type '+e.type);
        if (!isNum(e.matchSecond) || e.matchSecond<0) err('event '+e.id+' bad matchSecond');
        if (e.matchSecond < last) err('events out of order at '+e.id);
        last = e.matchSecond;
        if (!['official','illustrative'].includes(e.provenance)) err('event '+e.id+' bad provenance');
        if (OFFICIAL_TYPES.has(e.type) && e.provenance!=='official') err('event '+e.id+' type '+e.type+' must be official');
        if (!OFFICIAL_TYPES.has(e.type) && e.provenance!=='illustrative') err('event '+e.id+' type '+e.type+' must be illustrative');
        if (e.teamId!==undefined && e.teamId!==null && !teamIds.has(e.teamId)) err('event '+e.id+' unknown team');
        if (e.playerId!==undefined && e.playerId!==null && !playerIds.has(e.playerId)) err('event '+e.id+' unknown player');
        if (e.onId!==undefined && e.onId!==null && !playerIds.has(e.onId)) err('event '+e.id+' unknown substitute');
        for (const k of ['from','to','at']) if (e[k] && !(inUnit(e[k].x) && inUnit(e[k].y) && (e[k].z===undefined || inUnit(e[k].z)))) err('event '+e.id+' '+k+' not in 0..1');
        if (e.technique!==undefined && !TECHNIQUES.includes(e.technique)) err('event '+e.id+' bad technique '+e.technique);
        const maxSec = (p.subs && p.subs.range)? p.subs.range[1] : (p.official && p.official.extra)? PERIODS.extraTime.end : PERIODS.regulation.end;   // (Stage S, S-d: a half built on its own ends with it)
        if (e.type!==EVENT.SHOOTOUT_RESULT && e.type!==EVENT.PENALTIES && !/^SHOOTOUT_/.test(e.type) && e.matchSecond > maxSec) err('event '+e.id+' beyond the final whistle');   // (stage B4: the shoot-out comes after it)
      }
      const goals = p.events.filter(e=>e.type===EVENT.GOAL);
      const half = p.subs && p.subs.range? (s => s.minute*60 > p.subs.range[0] && (s.minute - 1)*60 < p.subs.range[1]) : null;   // (Stage S, S-d: a half built on its own has that half's goals)
      const want = half? (p.official.scorers||[]).filter(half).length : p.official? p.official.homeGoals + p.official.awayGoals : 0;
      if (p.official && goals.length !== want) err('GOAL events ('+goals.length+') must equal official goals');
    }
    return { ok: errors.length===0, errors };
  }

  // Deterministic 32-bit hash of a string (FNV-1a), used for presentation seeds.
  function hashString(s){ let h = 0x811c9dc5; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h>>>0; }
  // Small seeded generator for everything illustrative. Never the game's RNG.
  function seededRandom(seed){ let a = seed>>>0; const f = function(){ a = (a + 0x6D2B79F5)|0; let t = Math.imul(a ^ (a>>>15), 1|a); t = (t + Math.imul(t ^ (t>>>7), 61|t)) ^ t; return ((t ^ (t>>>14))>>>0) / 4294967296; };
    f.state = () => a; f.restore = v => { a = v|0; };   // where it is in its sequence (the tactics lean of the timeline keeps a goal's finish on the numbers it always had)
    return f; }

  // ---- team shape, shared by the timeline builder and the scene model ----
  // Anchors are in the ATTACKING frame: x 0 = own goal line, 1 = the goal being attacked.
  // Each TEAM gets a real formation template chosen from the role counts of its XI (the engine's
  // formations: 4-4-2, 4-3-3, 5-3-2, 3-5-2, 5-4-1, 4-5-1 and 3-4-3), with full-backs, wingers and
  // strikers where a coach would put them. shapePos() then slides the whole shape with the ball
  // and stretches it when attacking or compacts it when defending.
  const TEMPLATES = {
    '4-4-2': { DEF:[[0.24,0.12],[0.2,0.37],[0.2,0.63],[0.24,0.88]], MID:[[0.47,0.1],[0.42,0.37],[0.42,0.63],[0.47,0.9]], FWD:[[0.68,0.38],[0.68,0.62]] },
    '4-3-3': { DEF:[[0.24,0.12],[0.2,0.37],[0.2,0.63],[0.24,0.88]], MID:[[0.44,0.28],[0.4,0.5],[0.44,0.72]], FWD:[[0.66,0.14],[0.72,0.5],[0.66,0.86]] },
    '4-5-1': { DEF:[[0.24,0.12],[0.2,0.37],[0.2,0.63],[0.24,0.88]], MID:[[0.49,0.1],[0.43,0.3],[0.4,0.5],[0.43,0.7],[0.49,0.9]], FWD:[[0.7,0.5]] },
    '5-3-2': { DEF:[[0.27,0.1],[0.2,0.3],[0.18,0.5],[0.2,0.7],[0.27,0.9]], MID:[[0.44,0.28],[0.42,0.5],[0.44,0.72]], FWD:[[0.68,0.38],[0.68,0.62]] },
    '3-5-2': { DEF:[[0.2,0.28],[0.18,0.5],[0.2,0.72]], MID:[[0.5,0.08],[0.42,0.3],[0.4,0.5],[0.42,0.7],[0.5,0.92]], FWD:[[0.68,0.38],[0.68,0.62]] },
    '5-4-1': { DEF:[[0.27,0.1],[0.2,0.3],[0.18,0.5],[0.2,0.7],[0.27,0.9]], MID:[[0.47,0.12],[0.42,0.38],[0.42,0.62],[0.47,0.88]], FWD:[[0.7,0.5]] },
    '3-4-3': { DEF:[[0.2,0.28],[0.18,0.5],[0.2,0.72]], MID:[[0.47,0.12],[0.42,0.38],[0.42,0.62],[0.47,0.88]], FWD:[[0.66,0.16],[0.72,0.5],[0.66,0.84]] },
  };
  const LINE_X = { DEF: 0.21, MID: 0.42, FWD: 0.68 };
  const WIDTHS = { 1:[0.5], 2:[0.36,0.64], 3:[0.22,0.5,0.78], 4:[0.14,0.38,0.62,0.86], 5:[0.1,0.3,0.5,0.7,0.9] };
  function lineYs(n){ if (WIDTHS[n]) return WIDTHS[n]; const step = 0.84/(n-1); return Array.from({length:n}, (_,i)=>0.08+i*step); }
  function formationAnchors(players){
    const out = {}; const names = {};
    const teams = Array.from(new Set(players.map(p=>p.teamId)));
    for (const teamId of teams){
      const byRole = { GK:[], DEF:[], MID:[], FWD:[] };
      for (const pl of players) if (pl.teamId===teamId) byRole[pl.role].push(pl);
      const name = byRole.DEF.length+'-'+byRole.MID.length+'-'+byRole.FWD.length;
      const tpl = TEMPLATES[name]; names[teamId] = tpl? name : name+' (custom)';
      byRole.GK.forEach((pl,i)=>{ out[pl.id] = { x: 0.05, y: i? 0.5+0.1*i : 0.5 }; });
      for (const role of ['DEF','MID','FWD']){
        const list = byRole[role]; const n = list.length; if (!n) continue;
        if (tpl){ list.forEach((pl,i)=>{ const a = tpl[role][i]; out[pl.id] = { x: a[0], y: a[1] }; }); continue; }
        const ys = lineYs(n);   // a shape the templates do not cover: spread the line
        list.forEach((pl,i)=>{ const outer = n>=3 && (i===0 || i===n-1); out[pl.id] = { x: LINE_X[role] + (outer? 0.035 : 0), y: ys[i] }; });
      }
    }
    Object.defineProperty(out, 'formations', { value: names, enumerable: false });
    return out;
  }
  // attack: 0 = this team is defending (deeper, narrower), 1 = attacking (higher, wider); 0.5 = neutral
  // push (the tactics lean, stage B): the outfield players stand this much further up the pitch (a share of its length; negative is
  // deeper). Nothing passes it unless a side without the ball is pressing High or Low, so with none it is the rule it always was.
  function shapePos(anchor, role, ballAx, ballY, attack, push){
    attack = attack===undefined? 0.5 : attack;
    const slide = role==='GK'? 0.04 : 0.32, sway = role==='GK'? 0.25 : 0.3;
    const c = v => Math.max(0.02, Math.min(0.98, v));
    const depth = role==='GK'? 0 : (-0.06 + 0.1*attack), width = role==='GK'? 1 : (0.84 + 0.26*attack);
    let x = anchor.x + depth + (ballAx-0.5)*slide + ((push && role!=='GK')? push : 0);
    // a line never collapses onto its own goal: it holds its depth unless the ball is even deeper
    const floor = role==='DEF'? 0.1 : role==='MID'? 0.2 : role==='FWD'? 0.3 : 0;
    if (floor) x = Math.max(x, Math.min(floor, ballAx - 0.02));
    return { x: c(x), y: c(0.5 + (anchor.y-0.5)*width + (ballY-0.5)*sway) };
  }

  // Which way the home side attacks at a match second: +1 is towards x = 1. Ends change at half-time, again for extra
  // time and again at its interval, as in a real match (the timeline and the scene both ask here, so they always agree).
  function homeDirAt(p, second){
    const extra = !!(p && p.official && p.official.extra);
    if (extra && second >= PERIODS.extraTime.half) return -1;
    if (extra && second >= PERIODS.extraTime.start) return 1;
    return second >= PERIODS.regulation.half? -1 : 1;
  }
  MD.homeDirAt = homeDirAt;
  MD.SCHEMA_VERSION = SCHEMA_VERSION; MD.EVENT = EVENT; MD.OFFICIAL_TYPES = OFFICIAL_TYPES; MD.PERIODS = PERIODS; MD.TECHNIQUES = TECHNIQUES;
  MD.validate = validate; MD.hashString = hashString; MD.seededRandom = seededRandom;
  MD.formationAnchors = formationAnchors; MD.shapePos = shapePos; MD.FORMATION_TEMPLATES = TEMPLATES;
})(typeof window!=='undefined'? window : globalThis);
