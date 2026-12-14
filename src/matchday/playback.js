// ============================================================================
//  Matchday: playback controller
//  Drives football time for a presentation: play, pause, speed, seek, skip
//  and the event stream for commentary. It owns no game state and never
//  touches the save: it only turns real seconds into match seconds.
//
//  A full match is 90 minutes of match time but should take about 75 real
//  seconds to watch, so time runs at two rates. Highlight windows (the
//  build-up to every goal, cards, a handful of chances, kick-offs and the
//  final whistle) run close to real time; everything else fast-forwards.
//  The time map is built once from the presentation and is deterministic.
//
//  Public surface (see ARCHITECTURE_MATCHDAY.md):
//    const pb = Matchday.createPlayback(presentation, { onFrame, onEvent, onEnd, onState });
//    pb.play(); pb.pause(); pb.toggle(); pb.setSpeed(2); pb.seek(sec); pb.skip(); pb.dispose();
//    pb.state() -> { playing, speed, matchSecond, ended, fastForward, realDuration }
// ============================================================================
(function(root){
  const MD = root.Matchday; const EV = MD.EVENT; const P = MD.PERIODS;

  const DEFAULTS = {
    baseSeconds: 30,         // real seconds a match takes before its highlights are counted
    perHighlight: 7,         // real seconds added per highlight (a goal or a chance; a card counts half)
    minSeconds: 50, maxSeconds: 112,   // bounds on the real length of a regulation match at 1x
    extraTimeSeconds: 24,    // added when there is extra time
    highlightRate: 1.7,      // match seconds per real second inside a highlight (raised for goal-heavy games)
    maxHighlightRate: 2.8,   // never faster than this inside a highlight, even in a goal glut (the match runs longer instead)
    hardMaxSeconds: 125,     // ...up to this real length; past it the highlights speed up again, to 3.5 at most
    ceilingRate: 3.5,
    highlightShare: 0.85,    // at most this share of the real time goes to highlights
    maxChances: 5,           // non-goal chances shown as highlights in a goalless match (fewer as goals mount up)
    endHold: 2.5,            // real seconds to sit on the final whistle before onEnd
    replays: false,          // Stage D, D-c: a short replay of each goal (true, or a function asked at each goal so it can be turned off mid-match)
  };
  // Stage D, D-c (John, 10 December 2026): goal replays. Short, on by default with a setting to turn them off, skipped at once; the decisive
  // part of the goal (the last pass or cross and the finish, at most REPLAY.lead seconds before the ball goes in), at REPLAY.rate, after the
  // scorer's celebration has begun and before the next official moment. The clock stands still through it, so the score, the statistics
  // and the commentary do not move: no event is sent while it plays, and the match second the scoreboard is read at is the one it stopped
  // at. It shows only what has already happened. A goal confirmed after the referee consulted his linesman is replayed after his decision;
  // a goal disallowed, a shoot-out's kicks and a goal with no room before the next whistle get none.
  const REPLAY = { lead: 4.2, after: 0.8, rate: 0.8, at: 9, minAfter: 3.5 };   // (at 1x a replay lasts 6.25 s at most)
  function replaysOf(p, segs, end){
    const out = [], official = p.events.filter(e => e.provenance==='official');
    for (const g of p.events){
      if (g.type!==EV.GOAL || g.matchSecond >= end || g.so) continue;
      const seg = segs.find(x => !x.ff && !x.so && g.matchSecond >= x.a && g.matchSecond < x.b); if (!seg) continue;
      const shown = g.confirmAt || g.matchSecond, next = official.find(e => e.matchSecond > shown + 0.05 && e.type!==EV.CARD && e.type!==EV.SUBSTITUTION);
      let at = Math.min(seg.b - 0.1, Math.max(g.matchSecond + REPLAY.at, shown + 4), next? next.matchSecond - 0.3 : Infinity);
      if (at < shown + REPLAY.minAfter || at < g.matchSecond + REPLAY.minAfter) continue;
      // the decisive part: from just before the pass or cross that made it (if any, and not long before), to the ball in the net
      const chain = g.chanceId? p.events.filter(e => e.chanceId===g.chanceId && e.matchSecond < g.matchSecond && (e.type===EV.PASS || e.type===EV.CROSS) && e.from) : [];
      const last = chain.length? chain[chain.length - 1] : null, start = last? last.matchSecond - (last.duration || 0) - 0.6 : g.matchSecond - (g.duration || 0) - 1.6;
      const a = Math.max(g.matchSecond - REPLAY.lead, Math.min(start, g.matchSecond - (g.duration || 0) - 1.2)), b = g.matchSecond + REPLAY.after;
      out.push({ goalId: g.id, at: Math.round(at*100)/100, a: Math.round(a*100)/100, b: Math.round(b*100)/100, rate: REPLAY.rate, real: (b - a)/REPLAY.rate });
    }
    return out;
  }
  // how much an incident deserves a highlight, by what happened (the picker also wants variety and spread)
  const DRAMA = { post: 10, bar: 10, line: 9, parry: 8, header: 7, volley: 6, catch: 5, slide: 5, interception: 3, tackle: 3, over: 3, wide: 3, longthrow: 3, blocked: 2, trap: 3.5, offside: 2, appeal: 3.5 };   // (appeal: Stage D, D-b: a penalty appeal turned down, now and then shown, as a trap is)   // (trap, offside: Stage D, D-a: a man caught offside, now and then shown; a trap more often)   // (longthrow, stage C2b: one dealt with by the defence, no shot)

  const DC = () => !!(MD.stageDOn && MD.stageDOn() && MD.STYLE.dc!==false);
  const QB2 = () => !!(MD.stageQb2On && MD.stageQb2On());   // Stage Q, Q-b2
  const QB3 = () => !!(MD.stageQb3On && MD.stageQb3On());   // Stage Q, Q-b3
  const QB4 = () => !!(MD.stageQb4On && MD.stageQb4On());   // Stage Q, Q-b4
  const SHOTS = new Set([EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_POST, EV.SHOT_BLOCKED]);
  function mergeWindows(w, end){
    w.sort((x,y)=>x.a-y.a);
    const out = [];
    for (const x of w){ const last = out[out.length-1]; if (last && x.a<=last.b){ last.b = Math.max(last.b, x.b); } else out.push({ a: Math.max(0, x.a), b: x.b }); }
    for (const x of out) x.b = Math.min(x.b, end);
    return out.filter(x=>x.b>x.a);
  }
  const span = ws => ws.reduce((s,x)=>s+(x.b-x.a), 0);

  // The chances in a timeline, each with its span and a drama score: the events that share a chanceId form one
  // sequence (approach, finish, outcome, aftermath); a lone shot is its own sequence.
  function chancesOf(p){
    const byId = new Map(); const singles = [];
    const isShot = t => t===EV.SHOT_SAVED || t===EV.SHOT_WIDE || t===EV.SHOT_BLOCKED || t===EV.SHOT_POST;
    for (const e of p.events){
      if (e.type===EV.GOAL) continue;
      if (e.chanceId){ let c = byId.get(e.chanceId); if (!c){ c = { id: e.chanceId, events: [] }; byId.set(e.chanceId, c); } c.events.push(e); }
      else if (isShot(e.type)) singles.push({ id: e.id, events: [e] });
    }
    // a chance that ends with a corner and the chance that the corner is swung into are one sequence: a window
    // that showed the corner won must show what came of it
    const groups = Array.from(byId.values()).concat(singles).sort((x,y)=>x.events[0].matchSecond-y.events[0].matchSecond);
    const merged = [];
    for (const c of groups){
      const prev = merged[merged.length-1]; const tail = prev && prev.events[prev.events.length-1];
      const head = c.events[0]; const headStart = head.matchSecond - (head.duration||0);
      if (tail && tail.type===EV.CORNER && headStart <= tail.matchSecond + 6){ prev.events = prev.events.concat(c.events); continue; }
      merged.push({ id: c.id, events: c.events.slice() });
    }
    const out = [];
    for (const c of merged){
      const shots = c.events.filter(e=>isShot(e.type));
      const longThrow = c.events.some(e=>e.type===EV.THROW_IN && e.long);   // stage C2b: a long throw into the box, shown now and then
      const offside = c.events.find(e => e.type===EV.OFFSIDE);   // Stage D, D-a
      const appeal = c.events.find(e => e.type===EV.APPEAL && !e.consulted);   // Stage D, D-b (one asked about is always shown: its consultation's window)
      if (!shots.length && !longThrow && !offside && !appeal && !c.events.some(e=>e.type===EV.INTERCEPTION || (e.type===EV.TACKLE && e.slide))) continue;
      let score = 0; const tags = new Set();
      for (const e of c.events){
        const tag = e.type===EV.SHOT_POST? e.woodwork : e.type===EV.SHOT_SAVED? e.save : e.type===EV.SHOT_WIDE? e.miss : e.type===EV.SHOT_BLOCKED? (e.line? 'line' : e.slide? 'slide' : 'blocked') : e.type===EV.INTERCEPTION? 'interception' : e.type===EV.TACKLE? 'tackle' : null;
        if (tag){ score = Math.max(score, DRAMA[tag]||2); tags.add(tag); }
        if (e.technique==='header' && (isShot(e.type) || e.type===EV.CLEARANCE)){ score = Math.max(score, DRAMA.header); tags.add('header'); }
        if (e.technique==='volley' && isShot(e.type)){ score = Math.max(score, DRAMA.volley); tags.add('volley'); }
        if (e.type===EV.CORNER) tags.add('corner');
        if (e.type===EV.CROSS) tags.add('cross');
      }
      score += 0.6*(shots.length - 1) + (tags.has('corner')? 1 : 0) + (tags.has('cross')? 0.5 : 0);
      if (offside && !shots.length){ const tg = offside.trap? 'trap' : 'offside'; score = Math.max(score, DRAMA[tg]); tags.add(tg); tags.delete('cross'); }
      if (appeal && !shots.length){ score = Math.max(score, DRAMA.appeal); tags.add('appeal'); }
      if (longThrow){ tags.add('longthrow'); if (!shots.length){ score = DRAMA.longthrow; tags.delete('header'); } }   // (no shot: a long throw headed clear or claimed is a modest moment, level with a shot wide or over)
      const first = c.events[0], last = c.events[c.events.length-1];
      const start = Math.min(...c.events.map(e=>e.matchSecond - (e.duration||0)));
      out.push({ id: c.id, a: start - 6, b: (offside && !shots.length)? offside.matchSecond + 3.5 : last.matchSecond + 3.5, at: shots.length? shots[0].matchSecond : first.matchSecond, score, tags: Array.from(tags), shots: shots.length, events: c.events });
    }
    out.sort((x,y)=>x.at-y.at);
    return out;
  }


  // ============================================================================
  //  Stage Q, Q-b2 (John, 13 December 2026, 15:32: MATCHDAY-STAGE-Q-B2-BRIEF.md): the pace, and what a match's highlights are
  // ============================================================================
  // Until Q-b2 a match was given a length (30 seconds and 7 for each highlight, between 50 and 112) and its highlights were played
  // as fast as it took to fit: 2.8 match seconds a real second on average, never the 1.7 the viewer was built for. John: "the
  // football should no longer be played faster simply to squeeze more highlights into a predetermined viewing duration. A
  // particularly entertaining match with several goals and significant chances should naturally take longer to watch than a quiet
  // goalless draw." So with Q-b2 the football is played at one pace, chosen in the preview (MD.STYLE.qb2Pace: 2, 1.7 or 1.5; 'old'
  // is the old rule on the new programme, for comparison), and a match takes as long as what it shows. What it shows is chosen for
  // the football: every goal, penalty, dismissal, goal disallowed, consultation and confrontation as before, each from where its
  // own passage begins; a routine booking shortened to the foul and the card, or, in the middle third with nothing following,
  // left to the commentary, the card indicator and the match log; chances by how good they were, how they ended, the passage they
  // belong to and the state of the match, down to a floor and never below it to fill a programme; an offside only when it matters.
  // The pace the game plays at unless another is chosen: 2.0 from the Q-b3 and Q-b4 closeout (John, 14 December 2026, having
  // played both: "2.0× is the sweet spot for me. I initially preferred 1.7×, but after playing both, 1.7× felt slightly too slow.
  // At 2.0× the football still looks convincing and there's enough time to see the animations properly."). It was 1.7 from the
  // Q-b2 closeout (his choice of 13 December, which this replaces). Nothing else differs: the programme is the same at every pace.
  const QB2_PACES = { 2: 2.0, 1.7: 1.7, 1.5: 1.5 };
  const QB2_DEFAULT_PACE = 2.0;
  const qb2Pace = () => { const v = MD.STYLE && MD.STYLE.qb2Pace; return v==='old'? 'old' : QB2_PACES[v] || QB2_DEFAULT_PACE; };
  const Q = {
    kickOff: 4.5, halfBefore: 2.5, halfAfter: 4.0,          // the whistles: the tap and the first pass; the half-time whistle and the restart
    goalLead: [8, 20], goalActs: 1, goalTail: 11,                       // a goal: from where its passage begins (no less than 8 s before it, no more than 20), to its celebration and replay
    bookBefore: 3.6, bookAfter: 1.6,                        // a routine booking: the foul and the card
    chanceLead: [2.5, 8], chanceActs: 0, chanceTail: 2.6, deadTail: 2.2,   // a chance: from where its passage begins; until the keeper has it, or the ball is dead
    floor: 2.8,                                             // a chance below this is not shown, whatever else the match had
    maxChances: 6,                                          // the most ordinary chances a match shows (fewer as its goals mount)...
    always: 4.2, hardMax: 16,                               // ...but a chance worth this much is shown however many there have been: a match that had them takes longer to watch (hardMax is only a guard: no match in the samples has had as many; it was 9 until the checkpoint's measures found two such chances left out of one match that had eleven)
    gap: 1.3, gapCard: 1.7, cardLead: 0.6,                  // a fast-forward: real seconds. A booking told in one: the picture cuts to the referee as the card comes out and stays that long, under the BOOKED note and its commentary line
  };
  // Where the passage that leads to `t0` begins, for the side `teamId`. A passage is the move itself, not the whole possession: the
  // timeline's possessions run to half a minute of passes five seconds apart, and showing all of it is what made a goal's highlight
  // 35 seconds long. So: back over `acts` of the side's own passes or runs before `t0`, and from there to where it won the ball or
  // restarted (a tackle, a pass cut out, a free kick, a throw, a corner) when that comes next and within `most` seconds of `t0`.
  function passageStart(p, t0, teamId, most, acts){
    const ev = p.events; let start = t0, i = ev.length - 1, n = 0; while (i >= 0 && ev[i].matchSecond - (ev[i].duration || 0) >= t0 - 1e-6) i--;
    const RESTART = new Set([EV.THROW_IN, EV.CORNER, EV.FREE_KICK, EV.GOAL_KICK, EV.KICK_OFF, EV.SECOND_HALF, EV.ET_START]);
    // a connected passage (timeline.js, QB2_STYLE) begins where the timeline says it does: the tackle a break starts from, the foul a
    // free kick is given for, the throw. Back to the nearest such moment within reach, as long as the side has kept the ball since
    for (let j = i; j >= 0; j--){ const e = ev[j], s0 = e.matchSecond - (e.duration || 0); if (s0 < t0 - most) break;
      if (e.psg){ return Math.max(t0 - most, (e.type===EV.THROW_IN && e.collect!==undefined? e.collect : s0) - 1.2); }
      if (e.type===EV.CROWD || e.type===EV.CARD || e.type===EV.SENT_OFF || e.type===EV.DECISION) continue;
      if (e.teamId!==teamId || RESTART.has(e.type) || e.type===EV.TACKLE || e.type===EV.INTERCEPTION || e.type===EV.FOUL) break; }
    for (; i >= 0; i--){ const e = ev[i], s0 = e.matchSecond - (e.duration || 0); if (s0 < t0 - most) break;
      if (e.type===EV.CROWD || e.type===EV.CARD || e.type===EV.SENT_OFF || e.type===EV.DECISION) continue;
      if (RESTART.has(e.type)){ if (e.teamId===teamId) start = Math.min(start, (e.collect!==undefined? e.collect : s0) - 0.8); break; }
      if (e.type===EV.FOUL){ if (e.teamId!==teamId) start = Math.min(start, s0 - 1.2); break; }                       // fouled: the free kick that follows is the passage's start
      if (e.type===EV.INTERCEPTION){ if (e.teamId!==teamId) start = Math.min(start, e.matchSecond - Math.min(1.2, e.duration || 1)); break; }   // won by cutting out a pass
      if (e.type===EV.TACKLE){ if (e.teamId===teamId) start = Math.min(start, e.matchSecond - 1.2); break; }
      if (e.type===EV.CLEARANCE){ if (e.teamId!==teamId && e.toPlayerId) start = Math.min(start, e.matchSecond - 0.6); break; }
      if (e.teamId!==teamId) break;
      if (n >= acts) break;                                   // (the move, not the possession)
      if (e.type===EV.PASS || e.type===EV.RUN || e.type===EV.CROSS || e.type===EV.TAKE_ON){ start = Math.min(start, s0 - 0.6); n++; }
    }
    return Math.max(t0 - most, start);
  }
  // how much a chance is worth showing (Stage Q, Q-b2): the chance itself, how it ended, the passage, the state of the match
  function chanceValue(p, c, scoreAt){
    const shots = c.events.filter(e => SHOTS.has(e.type)), first = c.events[0];
    const parts = { chance: 0, ending: 0, passage: 0, match: 1, why: [] };
    // (Stage Q, Q-b3. John, 14 December 2026, asked whether every diving header, overhead kick, bicycle kick and chip should be
    // shown whatever came of it: "Yes, always show them". Until then a chip that missed was shown one time in nine. And the
    // extra worth Q-b2 meant for a special finish looked for the diving header under a name it does not have and not for the
    // overhead kick at all: with Q-b3 the four are named as the timeline names them. With Q-b3 off, as Q-b2 had it)
    const qb3 = QB3(), special = e => qb3? (e.finish==='chip' || e.finish==='bicycle' || e.finish==='overhead' || e.finish==='diving') : (e.finish==='chip' || e.finish==='bicycle' || e.finish==='divehead');
    if (!shots.length){
      const off = c.events.find(e => e.type===EV.OFFSIDE), ap = c.events.find(e => e.type===EV.APPEAL && !e.consulted);
      if (off){ // an offside is shown only when it matters: he was through on goal, or a trap caught him in a real attack
        const gx = off.recv? (off.recv.x > 0.5? 1 : 0) : 1, d = off.recv? Math.hypot((off.recv.x - gx)*105, (off.recv.y - 0.5)*68) : 40;
        // (John, 13 December 2026: "A striker being caught offside when through on goal. A dangerous attack being stopped. A genuinely
        // effective offside trap." "Routine offsides... should remain in the match record and commentary without requiring a
        // standalone highlight.") Through on goal: played in within twenty metres of the goal, in front of it. A dangerous attack:
        // caught from a cross within twelve metres. An effective trap: the line stepped up on a man within twenty-four metres.
        const lat = Math.abs((off.recv? off.recv.y : 0.5) - 0.5)*68, through = (off.how==='through' || off.how==='long' || off.how==='flick') && d <= 20 && lat <= 8, danger = !through && off.how==='cross' && d <= 12, trap = !through && !danger && !!off.trap && d <= 24 && lat <= 12;
        parts.chance = through? 2.2 : danger? 2.0 : trap? 1.9 : 0.6; parts.ending = (through || danger)? 0.9 : trap? 1.0 : 0; parts.why.push(through? 'offside, through on goal' : danger? 'offside, a dangerous attack stopped' : trap? 'offside trap' : 'offside'); }
      else if (ap){ parts.chance = 2.2; parts.ending = 1.0; parts.why.push('penalty appeal'); }
      else { parts.chance = 0.8; parts.why.push('no attempt'); }
    } else {
      let best = 0, bestE = 0;
      for (const e of shots){ const f = e.from || null, gx = f? (f.x > 0.5? 1 : 0) : 1, d = f? Math.hypot((f.x - gx)*105, (f.y - 0.5)*68) : 22;
        let q = d < 9? 3.0 : d < 13? 2.4 : d < 18? 1.6 : d < 25? 0.9 : 0.4; if (e.technique==='header' && d < 11) q += 0.3; if (special(e)) q += 0.4;
        let en = e.type===EV.SHOT_POST? 3.0 : (e.line || e.offLine)? 3.0 : e.type===EV.SHOT_SAVED? (e.save==='parry'? 2.2 + ((e.full || e.gk==='tipover' || e.gk==='tippost' || e.scramble)? 0.6 : 0) : (d < 13? 1.4 : 0.8)) : e.type===EV.SHOT_BLOCKED? (e.slide? 1.0 : 0.7) : (d < 13? 1.0 : 0.4);
        if (e.setPiece==='fk') q = Math.max(q, 1.2);
        if (q + en > best + bestE){ best = q; bestE = en; } }
      parts.chance = best; parts.ending = bestE;
      // the passage it belongs to
      let pg = Math.min(1.5, 0.5*(shots.length - 1)); if (shots.length > 1) parts.why.push('second attempt');
      const has = t => c.events.some(e => e.type===t);
      if (has(EV.CROSS) || has(EV.CORNER) || c.events.some(e => e.type===EV.FREE_KICK || e.delivery)){ pg += 0.5; parts.why.push(has(EV.CORNER)? 'corner' : c.events.some(e => e.type===EV.FREE_KICK || e.delivery)? 'free kick' : 'cross'); }
      if (has(EV.TAKE_ON) && c.events.some(e => e.type===EV.TAKE_ON && e.outcome==='beat')){ pg += 0.6; parts.why.push('man beaten'); }
      if (c.events.some(e => e.type===EV.THROW_IN)){ pg += 0.3; parts.why.push('throw-in'); }
      if (c.events.some(e => e.counter || e.psg==='counter')){ pg += 0.6; parts.why.push('counter'); }
      if (c.events.some(e => e.flick)){ pg += 0.4; parts.why.push('flick-on'); }
      if (c.events.some(e => e.psg==='second' || e.second)){ pg += 0.3; parts.why.push('loose ball'); }
      if (c.events.filter(e => e.type===EV.PASS).length >= 3) pg += 0.3;
      parts.passage = pg;
    }
    // the match: a chance to level or to lead late on counts for more; one in a match already decided for less
    const sc = scoreAt(c.at), H = p.teams.home.id, mine = first.teamId===H? sc.home - sc.away : sc.away - sc.home, late = c.at >= P.regulation.end - 15*60;
    parts.match = Math.abs(sc.home - sc.away) >= 3? 0.8 : (late && mine <= 0 && mine >= -1)? 1.25 : (mine <= 0 && mine >= -1)? 1.08 : 1;
    parts.value = Math.round((parts.chance + parts.ending + parts.passage)*parts.match*100)/100;
    if (qb3 && shots.some(special)){ parts.spectacular = true; parts.why.push('a spectacular attempt'); if (parts.value < Q.always) parts.value = Q.always; }   // (it must not be missed)
    return parts;
  }
  function buildProgramme(p, opts){
    const soRes = p.events.some(e => e.type===EV.SHOOTOUT_KICK)? p.events.find(e => e.type===EV.SHOOTOUT_RESULT) : null, soEnd = soRes? soRes.matchSecond + 0.5 : 0;
    const end = (p.subs && p.subs.range && p.subs.range[1])? p.subs.range[1] : p.official.extra? P.extraTime.end : P.regulation.end;
    const pace = qb2Pace(), H = p.teams.home.id;
    const goalsEv = p.events.filter(e => e.type===EV.GOAL && !e.so);
    const scoreAt = t => { let h = 0, a = 0; for (const g of goalsEv){ if ((g.confirmAt || g.matchSecond) > t) break; if (g.teamId===H) h++; else a++; } return { home: h, away: a }; };
    const must = [], told = [], list = []; let counted = 0;
    const add = (a, b, why, w) => { must.push({ a, b, why }); counted += w || 0; };
    add(0, Math.min(end, Q.kickOff), 'kick-off', 0);
    add(P.regulation.half - Q.halfBefore, Math.min(end, P.regulation.half + Q.halfAfter), 'half-time', 0);
    if (end > P.regulation.half + 60) add(P.regulation.end - 5, P.regulation.end + (p.official.extra? Q.halfAfter : 0), p.official.extra? 'extra time' : 'full time', 0);
    if (p.official.extra){ add(P.extraTime.half - Q.halfBefore, P.extraTime.half + Q.halfAfter, 'extra-time interval', 0); add(P.extraTime.end - 5, P.extraTime.end, 'full time', 0); }
    const all = chancesOf(p);
    const chanceOf = id => id? all.find(c => c.events.some(e => e.chanceId===id)) : null;
    for (const e of p.events){
      if (e.type===EV.GOAL && !e.so){
        const ch = chanceOf(e.chanceId) || null, evs = e.chanceId? p.events.filter(x => x.chanceId===e.chanceId) : [e], c0 = Math.min(...evs.map(x => x.matchSecond - (x.duration || 0)));
        let a = passageStart(p, c0, e.teamId, Q.goalLead[1], Q.goalActs) - 1.5; a = Math.max(e.matchSecond - Q.goalLead[1] - 2, Math.min(a, e.matchSecond - Q.goalLead[0]));
        if (e.setPiece==='pen' && e.chanceId) a = Math.min(a, c0 - 4);   // (a penalty: from before the foul, however long the wait for the kick)
        add(a, Math.min(end, e.matchSecond + Q.goalTail), 'goal', 1); void ch; }
      else if (e.type===EV.CARD){
        const second = e.card==='red';
        if (second){ add(e.matchSecond - 7, e.matchSecond + 4, e.second? 'second yellow' : 'red card', 0.5); continue; }
        told.push(e);                                        // a booking: decided below, once the passages are known
      }
      else if (e.type===EV.SUBSTITUTION && e.why!=='half-time') add(e.matchSecond - 1, Math.min(end, e.matchSecond + 11), 'substitution', 0.4);
      else if (e.type===EV.INJURY) add(e.matchSecond - 4, Math.min(end, e.matchSecond + 5), 'injury', 0.3);
      else if (e.type===EV.NO_GOAL && e.intoNet){ const c0 = e.runFrom!==undefined? Math.min(e.runFrom, e.playedAt - 4) : e.intoNet - 12; add(Math.max(e.intoNet - 22, Math.min(passageStart(p, c0, e.teamId, 14, Q.goalActs) - 1.5, e.intoNet - 9)), Math.min(end, (e.decideAt || e.whistleAt) + 8), 'goal disallowed', 0.8); }
      else if (e.type===EV.CONSULT){ const lead = e.subject==='appeal'? 10 : e.subject==='penalty'? 8 : 4; add(e.matchSecond - lead, Math.min(end, e.decideAt + 5), 'consultation', 0.5); }
      else if (e.type===EV.CONFRONTATION) add(e.matchSecond - 5, Math.min(end, e.until + 4), 'confrontation', 0.3);
      else if (e.type===EV.OFF_BALL) add(e.matchSecond - 4, Math.min(end, e.whistleAt + 3), 'off the ball', 0.2);
    }
    for (const c of all){ if (c.events.some(e => e.type===EV.PENALTY)) add(c.a + 2.5, c.b - 0.9, 'penalty', 1); }   // (the foul, the award, the kick and what follows, as they always were; opened three and a half seconds before the foul in place of six, closed a little sooner)
    for (const c of all){ const g = c.events.find(e => e.type===EV.FREE_KICK); if (!g) continue; if (g.shown===false) c.hidden = true; else add(c.a + 2.5, c.b - 0.9, 'free kick', 1); }
    for (const w of (opts.include || [])) add(w.a, w.b, 'asked for', 0);
    const backUp = a => { const c = all.find(c => c.a + 6 < a && a < c.b); return c? Math.min(a, c.a) : a; };
    for (const w of must) w.a = backUp(w.a);
    let windows = mergeWindows(must.map(w => ({ a: w.a, b: w.b })), end);
    const covered = (t, pad) => windows.some(x => t >= x.a - (pad || 0) && t <= x.b + (pad || 0));
    // ---- the chances: valued, then taken from the top down to the floor ----
    const inMust = c => windows.some(x => c.at >= x.a - 8 && c.at <= x.b + 4);
    for (const c of all){ const seenP = new Set(); for (const e of c.events) if (e.psg && !seenP.has(e.psg)){ seenP.add(e.psg); c.tags.push('psg:' + e.psg.replace(/-.*/, '')); } }   // (the kind of passage counts towards the variety of what is shown)
    // (Stage Q, Q-b3. A chance within eight seconds of something that must be shown has always been taken as part of it and
    // left out of the choosing. But when the chance is over before that highlight begins, it is not in it: a chip put wide at
    // 89:47, with the final whistle's highlight opening at 89:55, was neither chosen nor shown. Rare: one spectacular attempt in
    // 1,281 in the safeguard's two seasons. With Q-b3 a chance that must not be missed, as every spectacular attempt now is,
    // is left out of the choosing only when a highlight really holds its attempt. With Q-b3 off, as it was)
    const qb3p = QB3(), held = c => windows.some(x => c.at >= x.a && c.at <= x.b); let rescued = 0;
    const cands = !qb3p? all.filter(c => !inMust(c) && !c.hidden).map(c => { const v = chanceValue(p, c, scoreAt); c.q = v; return c; })
      : all.filter(c => !c.hidden).filter(c => { if (!inMust(c)){ c.q = chanceValue(p, c, scoreAt); return true; } if (held(c)) return false; const v = chanceValue(p, c, scoreAt); if (v.value < Q.always) return false; c.q = v; rescued++; return true; });
    const goals = goalsEv.length, maxChances = Math.max(3, Math.round(Q.maxChances - 0.5*goals));
    const picked = [], seen = {}, APPROACH = { cross: 1, corner: 1 };
    const note = (c, w) => { for (const tag of c.tags) if (!APPROACH[tag]) seen[tag] = (seen[tag] || 0) + w; };
    for (const c of all) if (inMust(c)) note(c, 0.5);
    const anchors = p.events.filter(e => e.type===EV.GOAL || (e.type===EV.CARD && e.card==='red')).map(e => ({ at: e.matchSecond }));
    for (let n = 0; n < Q.hardMax && cands.length; n++){
      let best = null, bestV = -1;
      for (const c of cands){ if (picked.includes(c) || (n >= maxChances && c.q.value < Q.always)) continue; let v = c.q.value;   // (past the usual number, only the ones that must not be missed)
        for (const tag of c.tags) if (seen[tag]) v *= Math.pow(0.85, seen[tag]);                    // variety: a kind already seen counts a little less
        const near = picked.concat(anchors).reduce((m, x) => Math.min(m, Math.abs(x.at - c.at)), 1e9); if (near < 90) v *= 0.85;   // spread: one close to another highlight a little less
        if (c.q.value >= Q.always) v += 100;                // (the ones that must not be missed come first, whatever has been seen already)
        if (v > bestV){ bestV = v; best = c; } }
      if (best && best.q.value >= Q.always) bestV -= 100;
      if (!best || (bestV < Q.floor && best.q.value < Q.always)) break;   // (no minimum: a quiet match shows what it had, and nothing to fill the time)
      best.q.shown = Math.round(bestV*100)/100; picked.push(best); note(best, 1);
    }
    const chanceWindow = c => { const shots = c.events.filter(e => SHOTS.has(e.type)), first = c.events[0], last = c.events[c.events.length - 1];
      const c0 = Math.min(...c.events.map(e => e.matchSecond - (e.duration || 0))), team = (shots[0] || first).teamId;
      const a = Math.max(c0 - Q.chanceLead[1], Math.min(passageStart(p, c0, team, Q.chanceLead[1], Q.chanceActs) - 1.2, c0 - Q.chanceLead[0]));
      const off = c.events.find(e => e.type===EV.OFFSIDE), dead = last.type===EV.SHOT_WIDE || last.type===EV.GOAL_KICK;
      return { a: backUp(a), b: (off && !shots.length)? off.matchSecond + 3.0 : last.matchSecond + (dead? Q.deadTail : Q.chanceTail) }; };
    for (const c of picked){ const w = chanceWindow(c); windows = mergeWindows(windows.concat([w]), end); counted++; list.push({ why: 'chance', at: c.at, id: c.id, a: w.a, b: w.b, value: c.q.value, parts: c.q }); }
    // ---- the bookings ----
    // Inside something already shown, a booking is seen there in full. Otherwise: one in the middle third that leads to nothing is
    // told (the commentary, the card over the picture, the match log, the man's record) and not shown; any other is shown short,
    // the foul and the card.
    const quiet = [];
    for (const e of told){
      if (covered(e.matchSecond)){ counted += 0.5; continue; }
      const x = e.at? e.at.x : 0.5, middle = x > 1/3 && x < 2/3;
      const leads = p.events.some(n => n.matchSecond > e.matchSecond && n.matchSecond <= e.matchSecond + 25 && (SHOTS.has(n.type) || n.type===EV.GOAL || n.type===EV.PENALTY || n.type===EV.FREE_KICK) && covered(n.matchSecond));
      if (middle && !leads){ quiet.push(e); continue; }
      windows = mergeWindows(windows.concat([{ a: e.matchSecond - Q.bookBefore, b: Math.min(end, e.matchSecond + Q.bookAfter) }]), end); counted += 0.5; list.push({ why: 'booking', at: e.matchSecond, a: e.matchSecond - Q.bookBefore, b: Math.min(end, e.matchSecond + Q.bookAfter) });
    }
    // ---- the pace ----
    const hl = span(windows), gapMatch = end - hl; let rate, segs = [], t = 0;
    const gaps = []; { let g0 = 0; for (const x of windows){ if (x.a > g0) gaps.push({ a: g0, b: x.a }); g0 = x.b; } if (g0 < end) gaps.push({ a: g0, b: end }); }
    if (pace==='old'){
      // the rule as it was, on this programme (for comparison): a length for the match, and the football as fast as it takes to fit
      const target = Math.max(opts.minSeconds, Math.min(opts.maxSeconds, opts.baseSeconds + opts.perHighlight*counted)) + (p.official.extra? opts.extraTimeSeconds : 0), budget = target*opts.highlightShare;
      rate = Math.max(opts.highlightRate, Math.min(opts.maxHighlightRate, hl/budget));
      const gapMin = Math.max(6, gapMatch/600), hardMax = opts.hardMaxSeconds + (p.official.extra? opts.extraTimeSeconds : 0);
      if (hl/rate + gapMin > hardMax) rate = Math.min(opts.ceilingRate, Math.max(rate, hl/(hardMax - gapMin)));
      const gapReal = Math.max(gapMin, target - hl/rate), ff = Math.min(600, Math.max(rate, gapMatch/gapReal));
      for (const g of gaps) g.rate = ff;
    } else {
      rate = pace;
      // A booking told and not shown (below) is not left to a line that races past: the fast-forward is cut in two there, and its
      // second part opens on the referee as the card comes out (a fast-forward shows the picture from where it starts, at the
      // football's pace, while the clock runs on), for long enough to read the note and the line. It is a notice, not a highlight:
      // no foul, no football, and the NEXT HIGHLIGHT label stays up.
      for (const g of gaps){ const cuts = []; for (const e of quiet){ const c = e.matchSecond - Q.cardLead; if (c > g.a + 0.5 && e.matchSecond < g.b - 0.2 && (!cuts.length || c - cuts[cuts.length - 1] > 3)) cuts.push(c); }
        g.pieces = []; let a = g.a; for (const c of cuts){ g.pieces.push({ a, b: c, real: a===g.a? Q.gap*0.6 : Q.gapCard, notice: a!==g.a }); a = c; } g.pieces.push({ a, b: g.b, real: cuts.length? Q.gapCard : Q.gap, notice: !!cuts.length });
        for (const q of g.pieces) q.rate = Math.min(600, Math.max(rate, (q.b - q.a)/q.real)); g.rate = Math.max(...g.pieces.map(q => q.rate)); }
    }
    const ffOf = g => g.pieces? g.pieces.map(q => Object.assign({ a: q.a, b: q.b, rate: q.rate, ff: true }, q.notice? { notice: true } : {})) : [{ a: g.a, b: g.b, rate: g.rate, ff: true }];
    for (const x of windows){ const g = gaps.find(q => q.b===x.a); if (g) for (const q of ffOf(g)) segs.push(q); segs.push({ a: x.a, b: x.b, rate, ff: false }); t = x.b; }
    if (t < end){ const g = gaps[gaps.length - 1]; for (const q of ffOf(g)) segs.push(q); }
    if (soRes && soEnd > end) shootOutSegs(p, segs, end, soEnd, pace==='old'? opts.highlightRate : rate);
    const realDuration = segs.reduce((s, x) => s + (x.b - x.a)/x.rate, 0);
    const replays = (MD.stageDOn && MD.stageDOn() && MD.STYLE.dc!==false)? replaysOf(p, segs, end) : [];
    return { replays, replaySeconds: replays.reduce((s, r) => s + r.real, 0), segs, end: soRes? Math.max(end, soEnd) : end, realDuration, ffRate: Math.max(...gaps.map(g => g.rate), rate), highlightRate: rate, highlightSeconds: hl/rate, target: realDuration,
      highlights: windows.length, weight: counted, chances: picked.map(c => ({ id: c.id, at: c.at, score: c.q.value, tags: c.tags, parts: c.q })),
      qb2: { rescued, pace, matchSeconds: hl, reasons: must.map(w => ({ why: w.why, a: w.a, b: w.b })).concat(list), told: quiet.map(e => ({ at: e.matchSecond, playerId: e.playerId })), candidates: cands.map(c => ({ id: c.id, at: c.at, value: c.q.value, shown: picked.includes(c), parts: c.q, tags: c.tags })), floor: Q.floor } };
  }

  // ---- time map ----
  // Segments [a,b,rate]: rate is match seconds per real second at 1x. Highlights (goals, cards, kick-offs,
  // whistles and the best chances) play at highlightRate; the rest fast-forwards. The real length of the match
  // grows with the number of highlights, so a quiet 0-0 is over sooner than a 4-3. Goal-heavy matches speed
  // the highlights up rather than overrun.
  // the shoot-out's own programme after the match's (stage B4), played whole at the plain pace
  function shootOutSegs(p, segs, end, soEnd, soRate){
      // A long sudden death (John, 5 December 2026, 21:00: "gradually shorten the preparation during extended sudden death,
      // particularly the walk from the centre circle and the time spent collecting and placing the ball"). From the second round
      // of sudden death (the thirteenth kick) the picture cuts, as television does, from the taker leaving the circle to him
      // nearer the ball, a little more at each kick: first part of the walk, then the rest of it, then the carrying, and from the
      // fifth such kick most of the walk back to his run-up as well. What is shown is played at the plain pace: the wait for the
      // whistle, the run-up, the strike, the flight, the dive and the reactions are never shortened. The match time and every
      // event are as before; only what is shown between them is cut.
      const cuts = [];
      for (const k of p.events.filter(e => e.type===EV.SHOOTOUT_KICK && e.so && e.so.n > 12)){
        const d = k.so, j = d.n - 12, S = k.matchSecond, C = d.collect, T = MD.penTiming? MD.penTiming(d, S, k.kickAt) : null; if (!T) continue;
        const shown = Math.max(2.4, 12 - 2.4*j);                                 // of the walk from the circle: 9.6, 7.2, 4.8, then 2.4 s
        const land = j===1? C - 1.2 : j===2? C - 0.4 : j===3? C + 0.45 + 0.5*Math.max(0, T.placeFrom - C - 0.45) : T.placeFrom - 0.2;
        if (land - (S + shown) > 0.5) cuts.push({ a: S + shown, b: land });
        if (j >= 5){ const a2 = T.placeTo + 0.6, b2 = T.runFrom - T.pause - 1.5; if (b2 - a2 > 0.8) cuts.push({ a: a2, b: b2 }); }   // the walk back: its last second and a half shown
      }
      let t0 = end;
      for (const c of cuts.sort((x, y) => x.a - y.a)){ if (c.a < t0 || c.b > soEnd) continue; segs.push({ a: t0, b: c.a, rate: soRate, ff: false, so: true }); segs.push({ a: c.a, b: c.b, rate: 600, ff: false, so: true, cut: true }); t0 = c.b; }
      segs.push({ a: t0, b: soEnd, rate: soRate, ff: false, so: true });
      }
  function buildTimeMap(p, opts){
    if (QB2()) return buildProgramme(p, opts);   // (Stage Q, Q-b2: above)
    const soRes = p.events.some(e => e.type===EV.SHOOTOUT_KICK)? p.events.find(e => e.type===EV.SHOOTOUT_RESULT) : null;   // stage B4: the shoot-out is played after the final whistle
    // The shoot-out is a programme of its own after the match's (John, 5 December 2026: "a special occasion", with "tension increasing"):
    // it is played whole at the plain highlights pace, whatever the match's own highlights needed, and its length is not taken out of
    // the match's. The match's time map is built to the final whistle as before; the shoot-out is one more segment after it.
    const soEnd = soRes? soRes.matchSecond + 0.5 : 0;
    const end = (p.subs && p.subs.range && p.subs.range[1])? p.subs.range[1] : p.official.extra? P.extraTime.end : P.regulation.end;   // (Stage S, S-d: a half watched on its own)
    const must = [];
    must.push({ a:0, b:10 });
    must.push({ a:P.regulation.half-4, b:Math.min(end, P.regulation.half+8) });
    if (end > P.regulation.half + 60) must.push({ a:P.regulation.end-5, b:P.regulation.end + (p.official.extra? 8 : 0) });
    if (p.official.extra){ must.push({ a:P.extraTime.half-4, b:P.extraTime.half+6 }); must.push({ a:P.extraTime.end-5, b:P.extraTime.end }); }
    // stage B4: a shoot-out is shown whole, from the final whistle to the winners round their hero
    let counted = 0;
    for (const e of p.events){
      if (e.type===EV.GOAL){
        // (stage B3: a goal from the penalty spot is shown from before the foul, however long the wait for the kick was)
        const a0 = (e.setPiece==='pen' && e.chanceId)? Math.min(...p.events.filter(x => x.chanceId===e.chanceId).map(x => x.matchSecond - (x.duration||0))) - 4 : Infinity;
        must.push({ a: Math.min(e.matchSecond-24, a0), b:Math.min(end, e.matchSecond+11) }); counted++; }
      else if (e.type===EV.CARD){ must.push({ a:e.matchSecond-7, b:e.matchSecond+4 }); counted += 0.5; }
      else if (e.type===EV.SUBSTITUTION && e.why!=='half-time'){ must.push({ a:e.matchSecond-1, b:Math.min(end, e.matchSecond+11) }); counted += 0.4; }   // (Stage S, S-d: the man going off and the substitute running on)
      else if (e.type===EV.INJURY){ must.push({ a:e.matchSecond-4, b:Math.min(end, e.matchSecond+5) }); counted += 0.3; }
      // Stage D, D-a: a goal disallowed is shown as a goal is, from its build-up to the free kick being taken
      else if (e.type===EV.NO_GOAL && e.intoNet){ must.push({ a: e.intoNet - 22, b: Math.min(end, (e.decideAt || e.whistleAt) + 8) }); counted += 0.8; }   // (Stage D, D-b: after a consultation, to its decision and the free kick)
      // Stage D, D-b: the referee asking his linesman is always shown, from what led to it to the decision; so is a confrontation, and
      // an offence behind the referee's back from the moment it happens (the red card that follows has its own window)
      else if (e.type===EV.CONSULT){ const lead = e.subject==='appeal'? 10 : e.subject==='penalty'? 8 : 4; must.push({ a: e.matchSecond - lead, b: Math.min(end, e.decideAt + 5) }); counted += 0.5; }
      else if (e.type===EV.CONFRONTATION){ must.push({ a: e.matchSecond - 5, b: Math.min(end, e.until + 4) }); counted += 0.3; }
      else if (e.type===EV.OFF_BALL){ must.push({ a: e.matchSecond - 4, b: Math.min(end, e.whistleAt + 3) }); counted += 0.2; }
    }
    const all = chancesOf(p);
    // Stage B2, direct free kicks (John, 5 December 2026). One that ends in a goal, a save, the post or the bar is always
    // shown, from the foul to what came of it. One that goes wide, over or into the wall is not a highlight: it is never
    // picked as one. (It is still in the timeline, as the record has it, and a card shown for its foul is still shown: a
    // card has a window of its own.) opts.include: windows a caller wants shown whatever they hold (the developer's
    // free-kick review shows every kind).
    // stage B3 (John, 5 December 2026: "every recorded penalty should be shown, regardless of its outcome"): always
    for (const c of all){ if (c.events.some(e => e.type===EV.PENALTY)){ must.push({ a: c.a, b: c.b }); counted++; } }
    for (const c of all){ const g = c.events.find(e => e.type===EV.FREE_KICK); if (!g) continue;
      if (g.shown===false) c.hidden = true; else { must.push({ a: c.a, b: c.b }); counted++; } }
    for (const w of (opts.include || [])) must.push({ a: w.a, b: w.b });
    // no window opens in the middle of a chance (a corner's window would otherwise cut into the shot that won it):
    // it backs up to the start of that chance
    const backUp = a => { const c = all.find(c=>c.a + 6 < a && a < c.b); return c? Math.min(a, c.a) : a; };
    for (const w of must) w.a = backUp(w.a);
    let windows = mergeWindows(must, end);
    // the best chances, for drama, variety and spread: a repeated kind counts for less, so does one close to a
    // window already chosen; picked deterministically from the timeline alone
    const inMust = c => windows.some(x=>c.at>=x.a-8 && c.at<=x.b+4);
    const chances = all.filter(c=>!inMust(c) && !c.hidden);
    // a goal-laden match needs fewer extra chances to fill its programme; a 0-0 shows the best of what it had
    const goals = p.events.filter(e=>e.type===EV.GOAL).length;
    const maxChances = Math.max(2, Math.round(opts.maxChances - 0.7*goals));
    const picked = []; const seen = {};
    // variety is about what happened (the outcome, the technique), not how the ball arrived: a cross or a corner is
    // not something the viewer has "seen enough of"
    const APPROACH = { cross: 1, corner: 1 };
    const note = (c, w) => { for (const tag of c.tags) if (!APPROACH[tag]) seen[tag] = (seen[tag]||0) + w; };
    // what the goal and card windows already show counts towards variety (a parry before a goal is a parry seen)
    for (const c of all) if (inMust(c)) note(c, 0.5);
    // highlights spread out from the incidents already shown (goals, cards, chances picked), not from the whistles
    const anchors = p.events.filter(e=>e.type===EV.GOAL || e.type===EV.CARD).map(e=>({ at: e.matchSecond }));
    for (let n=0; n<maxChances && chances.length; n++){
      let best = null, bestV = -1;
      for (const c of chances){
        if (picked.includes(c)) continue;
        let v = c.score;
        for (const tag of c.tags) if (seen[tag]) v *= Math.pow(0.6, seen[tag]);
        const near = picked.concat(anchors).reduce((m,x)=>Math.min(m, Math.abs(x.at - c.at)), 1e9);
        if (near < 120) v *= 0.5; else if (near < 300) v *= 0.8;
        if (v > bestV){ bestV = v; best = c; }
      }
      if (!best || bestV < 1.5) break;
      picked.push(best); note(best, 1);
    }
    for (const c of picked){ windows = mergeWindows(windows.concat([{ a: backUp(c.a), b: c.b }]), end); counted++; }
    const target = Math.max(opts.minSeconds, Math.min(opts.maxSeconds, opts.baseSeconds + opts.perHighlight*counted)) + (p.official.extra? opts.extraTimeSeconds : 0);
    const budget = target*opts.highlightShare;
    let rate = Math.max(opts.highlightRate, Math.min(opts.maxHighlightRate, span(windows)/budget));
    const gapMatch = end - span(windows);
    const gapMin = Math.max(6, gapMatch/600);                                  // the fast-forwards never run faster than 600x
    const hardMax = opts.hardMaxSeconds + (p.official.extra? opts.extraTimeSeconds : 0);
    if (span(windows)/rate + gapMin > hardMax) rate = Math.min(opts.ceilingRate, Math.max(rate, span(windows)/(hardMax - gapMin)));
    const hlReal = span(windows)/rate;
    const gapReal = Math.max(gapMin, target - hlReal);
    const ffRate = Math.min(600, Math.max(rate, gapMatch/gapReal));
    const segs = []; let t = 0;
    for (const x of windows){
      if (x.a>t) segs.push({ a:t, b:x.a, rate: ffRate, ff:true });
      segs.push({ a:x.a, b:x.b, rate, ff:false });
      t = x.b;
    }
    if (t<end) segs.push({ a:t, b:end, rate: ffRate, ff:true });
    if (soRes && soEnd > end) shootOutSegs(p, segs, end, soEnd, opts.highlightRate);
    const realDuration = segs.reduce((s,x)=>s+(x.b-x.a)/x.rate, 0);
    const replays = (MD.stageDOn && MD.stageDOn() && MD.STYLE.dc!==false)? replaysOf(p, segs, end) : [];
    return { replays, replaySeconds: replays.reduce((s, r) => s + r.real, 0), segs, end: soRes? Math.max(end, soEnd) : end, realDuration, ffRate, highlightRate: rate, highlightSeconds: hlReal, target, highlights: windows.length, weight: counted, chances: picked.map(c=>({ id: c.id, at: c.at, score: c.score, tags: c.tags })) };
  }

  // Stage D, D-c (John, 10 December 2026): significant moments. How big a chance was, from what the picture shows (never the record's
  // figures): a shot from close in, off the woodwork, cleared off the line, or a save that had to be made is a big chance; a shot from
  // range that goes wide or over is a small one. 0 for anything that is not a shot that missed. The crowd's noise and the commentator's
  // reaction follow it, varied by the match (late on, the score close) and drawn by a hash of the match and the moment, so the same chance
  // is always met the same way and no two are met in a fixed order.

  function chanceSize(e){
    if (!SHOTS.has(e.type) || e.so || e.setPiece==='pen') return 0;
    const f = e.from || null, gx = f? (f.x > 0.5? 1 : 0) : null, d = f? Math.hypot((f.x - gx)*105, (f.y - 0.5)*68) : 20;
    let k = d < 9? 1.45 : d < 13? 1.2 : d < 18? 0.95 : d < 25? 0.75 : 0.55;
    if (e.type===EV.SHOT_POST) k = Math.max(k, 1.4) + 0.15; else if (e.offLine || e.line) k = Math.max(k, 1.45);
    else if (e.type===EV.SHOT_SAVED){ k += e.save==='parry'? 0.15 : 0; if (e.full || e.tip) k += 0.15; }
    else if (e.type===EV.SHOT_BLOCKED) k -= 0.15;
    else if (e.type===EV.SHOT_WIDE && d > 18) k -= 0.1;
    if (e.technique==='header' && d < 11) k += 0.1;
    return Math.max(0.4, Math.min(1.7, Math.round(k*100)/100));
  }
  const BIG = 1.15;
  const REACT = {
    wide: ['What a chance that was!', 'How has that not gone in?', 'He really should have scored there.', 'Inches wide! The crowd can hardly believe it.', 'So close!', 'That was the moment, and it has gone begging.'],
    saved: ['What a save!', 'Brilliant from the goalkeeper!', 'A wonderful stop to keep that out.', 'The keeper denies him!', 'Somehow kept out!', 'Superb goalkeeping.'],
    post: ['Off the woodwork! So close!', 'It came back off the frame of the goal!', 'Unlucky! The woodwork saves them.', 'Agonisingly close!'],
    blocked: ['A vital block!', 'Thrown bodies in the way, and it is cleared!', 'Brave defending to stop that one.'],
  };
  function reactionOf(p, e, size){
    const pool = e.type===EV.SHOT_POST? REACT.post : e.type===EV.SHOT_SAVED? REACT.saved : e.type===EV.SHOT_BLOCKED? REACT.blocked : REACT.wide;
    const h = MD.hashString? MD.hashString(p.matchId + ':' + e.id) : Math.round(e.matchSecond*7);
    if (size < BIG + (h % 5)*0.06) return null;   // not every big chance gets a line: a bigger one more often
    return pool[h % pool.length];
  }
  MD.chanceSize = chanceSize;

  // ---- commentary lines ----
  // A line is spoken either as an action starts (`say`, at the launch of a flight) or as it resolves (`text`, at the
  // event's second). Each highlight window also opens with a lead-in naming the side coming forward, so the last
  // line of the previous passage never sits under a new attack.
  const LEAD = ['%T come forward.', '%T build an attack.', '%T on the ball.', '%T push up.'];
  function linesOf(p, map){
    const lines = [];
    const H = p.teams.home.id; const nameOf = id => (id===H? p.teams.home : p.teams.away).short || (id===H? p.teams.home : p.teams.away).name;
    for (const e of p.events){
      if (e.say) lines.push({ t: Math.round((e.matchSecond - (e.duration||0))*100)/100, text: e.say, eventId: e.id, official: e.provenance==='official' && e.type!==EV.GOAL, say: true });
      if (e.text) lines.push({ t: e.matchSecond, text: e.text, eventId: e.id, official: e.provenance==='official' });
      if (DC() && SHOTS.has(e.type)){ const k = chanceSize(e), r = k? reactionOf(p, e, k) : null; if (r) lines.push({ t: Math.round((e.matchSecond + 1.3)*100)/100, text: r, eventId: e.id, official: false, react: true }); }   // (Stage D, D-c)
      // Stage Q, Q-b2, V10 (John, 13 December 2026: "the flag, referee's decision, NO GOAL message and commentary appear in the
      // appropriate sequence. The viewer should never be left wondering why an apparent goal hasn't counted"). A goal disallowed for
      // offside: the flag is told as it goes up, before the ball is in the net (a note over the picture too: the linesman may be
      // out of a phone's close picture); the referee's decision and the NO GOAL message follow at his whistle, and the players react
      // after that.
      if (QB2() && e.type===EV.NO_GOAL && e.reason!=='foul' && e.flagAt!==null && e.flagAt!==undefined && e.intoNet && e.flagAt < e.intoNet)
        lines.push({ t: e.flagAt, text: 'The linesman\'s flag is up!', eventId: e.id, official: false, flag: true, badge: 'flag' });
    }
    const OPENERS = [EV.KICK_OFF, EV.SECOND_HALF, EV.ET_START, EV.HALF_TIME, EV.FULL_TIME, EV.ET_HALF, EV.ET_END, EV.CORNER, EV.GOAL_KICK, EV.PENALTIES, EV.SHOOTOUT_RESULT];
    const WITH_BALL = [EV.PASS, EV.CROSS, EV.SHOT_SAVED, EV.SHOT_WIDE, EV.SHOT_BLOCKED, EV.SHOT_POST, EV.GOAL, EV.INTERCEPTION, EV.CLEARANCE];
    const playerName = id => { const q = p.players.find(x=>x.id===id); return q? q.name : null; };
    const otherTeam = id => id===H? p.teams.away.id : H;
    for (const seg of map.segs){
      if (seg.ff || seg.b - seg.a < 7) continue;
      // a lead-in unless the window opens on a restart or a whistle, which speak for themselves
      if (p.events.some(e=>e.matchSecond >= seg.a && e.matchSecond <= seg.a + 1.5 && OPENERS.includes(e.type))) continue;
      const first = p.events.find(e=>e.matchSecond >= seg.a && e.matchSecond <= seg.b && WITH_BALL.includes(e.type) && e.teamId);
      const foul = first? null : p.events.find(e=>e.matchSecond >= seg.a && e.matchSecond <= seg.b && e.type===EV.FOUL && e.teamId);
      const team = first? first.teamId : foul? otherTeam(foul.teamId) : null;
      if (!team) continue;
      const pick = (MD.hashString? MD.hashString(p.matchId+':'+seg.a) : Math.round(seg.a)) % LEAD.length;
      lines.push({ t: seg.a + 0.2, text: LEAD[pick].replace('%T', nameOf(team)), eventId: null, official: false, lead: true });
    }
    lines.sort((a,b)=>a.t-b.t);
    // nobody shoots under a line more than a few seconds old: a build-up line names the man on the ball
    const extra = [];
    for (const e of p.events){
      if (!/SHOT|GOAL/.test(e.type) || !e.duration) continue;
      const launch = e.matchSecond - e.duration;
      const seg = map.segs.find(x=>launch >= x.a && launch < x.b); if (!seg || seg.ff) continue;
      if (lines.some(l=>l.t >= Math.max(seg.a, launch - 6) && l.t < launch)) continue;
      if (e.type===EV.SHOOTOUT_SHOT){ const tk = playerName(e.playerId); extra.push({ t: Math.round(Math.max(seg.a + 0.3, launch - 2.2)*100)/100, text: (tk || nameOf(e.teamId)) + ' runs up...', eventId: null, official: false, lead: true }); continue; }   // (B4: a shoot-out kick, a line of its own)
      const feed = p.events.filter(x=>(x.type===EV.PASS || x.type===EV.CROSS) && x.matchSecond <= launch && x.matchSecond > launch - 12).pop();
      const who = feed && feed.toPlayerId? playerName(feed.toPlayerId) : null;
      extra.push({ t: Math.round(Math.max(seg.a + 0.3, launch - 2.2)*100)/100, text: who? who+' has it...' : nameOf(e.teamId)+' press forward.', eventId: null, official: false, lead: true });
    }
    for (const l of extra) lines.push(l);
    lines.sort((a,b)=>a.t-b.t);
    return lines;
  }

  function createPlayback(p, options){
    const opts = Object.assign({}, DEFAULTS, options||{});
    if (!p.events) throw new Error('createPlayback needs a presentation with events');
    const map = buildTimeMap(p, opts);
    const lines = linesOf(p, map);
    const finalSecond = Math.max(p.events[p.events.length-1].matchSecond, map.end);   // SHOOTOUT_RESULT can sit 1s past the end; a staged shoot-out's map ends half a second after its result (B4)
    // matchSecond is the official clock. sceneSecond is what the renderer should draw: the same
    // during highlights, but during fast-forward the picture keeps playing at normal pace from
    // where the gap started while the clock races ahead, then cuts to the next highlight.
    const st = { playing:false, speed:1, matchSecond:0, sceneSecond:0, ended:false, fastForward:false, realDuration: map.realDuration, endHold: 0, sinceCut: 99, replay: null };
    let curSeg = null, segVisual = 0;   // the segment being played and the visual seconds elapsed in it
    let raf = 0, lastTs = 0, nextEvent = 0, nextLine = 0, disposed = false, nextReplay = 0;
    const replaysOn = () => typeof opts.replays==='function'? !!opts.replays() : !!opts.replays;
    const syncReplay = s => { nextReplay = 0; while (nextReplay < map.replays.length && map.replays[nextReplay].at <= s) nextReplay++; };
    // (Stage D, D-c) a replay: the clock (matchSecond) stands at its point while the picture (sceneSecond) plays the goal again
    function startReplay(r){ st.replay = { goalId: r.goalId, a: r.a, b: r.b, at: r.at, t: r.a, rate: r.rate }; st.sceneSecond = r.a; st.sinceCut = 0; st.replayA = st.segA; st.replayB = st.segB; st.segA = r.a; st.segB = r.b; st.segFF = false; emit('onReplay', st.replay, st); }
    function endReplay(skipped){ if (!st.replay) return; const r = st.replay; st.replay = null; st.sceneSecond = st.matchSecond; st.sinceCut = 0; st.segA = st.replayA; st.segB = st.replayB; st.replaysShown = (st.replaysShown||0) + 1; if (skipped) st.replaysSkipped = (st.replaysSkipped||0) + 1; emit('onReplay', null, st, r); }
    const emit = (name, ...args) => { const f = opts[name]; if (typeof f==='function') f(...args); };
    const segAt = s => { for (const x of map.segs) if (s>=x.a && s<x.b) return x; return map.segs[map.segs.length-1]; };

    function fireEventsUpTo(s, officialOnly){
      while (nextEvent < p.events.length && p.events[nextEvent].matchSecond <= s){
        const e = p.events[nextEvent++];
        // commentary: every official event; illustrative lines only inside highlights
        if (e.provenance==='official') emit('onEvent', e);
        else if (!officialOnly && e.text && !segAt(e.matchSecond).ff) emit('onEvent', e);
      }
    }
    function syncEventIndex(s){ nextEvent = 0; while (nextEvent < p.events.length && p.events[nextEvent].matchSecond <= s) nextEvent++; }
    // commentary: official lines always; the rest only inside highlights
    const audible = l => l.official || !segAt(l.t).ff;
    function fireLinesUpTo(s, officialOnly){
      while (nextLine < lines.length && lines[nextLine].t <= s){ const l = lines[nextLine++]; if (officialOnly? l.official : audible(l)) emit('onLine', l); }
    }
    // after a seek: the latest audible line at or before s is what the board should show
    function syncLineIndex(s){ nextLine = 0; let last = null; while (nextLine < lines.length && lines[nextLine].t <= s){ const l = lines[nextLine++]; if (audible(l)) last = l; } if (last) emit('onLine', last); }

    function frame(ts){
      raf = 0;
      if (disposed || !st.playing) return;
      const dt = lastTs? Math.min(0.1, (ts-lastTs)/1000) : 0; lastTs = ts;
      st.sinceCut += dt;
      if (st.replay){
        const r = st.replay; r.t = Math.min(r.b, r.t + r.rate*st.speed*dt); st.sceneSecond = r.t; st.replayReal = (st.replayReal||0) + dt;
        emit('onFrame', st.matchSecond, st);
        if (r.t >= r.b) endReplay(false);
        raf = root.requestAnimationFrame(frame); return;
      }
      if (st.matchSecond >= map.end){
        st.fastForward = false;
        // hold on the whistle (and the shoot-out line) before handing back
        st.endHold += dt;
        if (st.matchSecond < finalSecond){ st.matchSecond = finalSecond; fireEventsUpTo(finalSecond); fireLinesUpTo(finalSecond); }
        st.sceneSecond = st.matchSecond;
        emit('onFrame', st.matchSecond, st);
        if (st.endHold >= opts.endHold){ finish(); return; }
      } else {
        const seg = segAt(st.matchSecond);
        if (seg!==curSeg){ if ((curSeg && (curSeg.ff || curSeg.cut)) || seg.cut) st.sinceCut = 0; curSeg = seg; segVisual = 0; st.segA = seg.a; st.segB = seg.b; st.segFF = !!seg.ff; }   // a cut when a fast-forward ends
        st.fastForward = seg.ff;
        let adv = seg.rate * st.speed * dt;
        // do not let one real frame leap over a segment boundary at the wrong rate
        if (st.matchSecond + adv > seg.b) adv = Math.max(seg.b - st.matchSecond, 0.001);
        const rp = map.replays[nextReplay];
        if (rp && st.matchSecond + adv >= rp.at){ nextReplay++;
          if (replaysOn() && !seg.ff){ st.matchSecond = rp.at; st.sceneSecond = rp.at; fireEventsUpTo(rp.at); fireLinesUpTo(rp.at); emit('onFrame', st.matchSecond, st); startReplay(rp); raf = root.requestAnimationFrame(frame); return; } }
        st.matchSecond = Math.min(map.end, st.matchSecond + adv);
        if (seg.ff){ segVisual += map.highlightRate * st.speed * dt; st.sceneSecond = Math.min(seg.b - 0.001, seg.a + segVisual); }
        else st.sceneSecond = st.matchSecond;
        fireEventsUpTo(st.matchSecond); fireLinesUpTo(st.matchSecond);
        emit('onFrame', st.matchSecond, st);
      }
      raf = root.requestAnimationFrame(frame);
    }
    function finish(){ if (st.ended) return; if (st.replay) endReplay(true); st.ended = true; st.playing = false; st.matchSecond = finalSecond; st.sceneSecond = finalSecond; fireEventsUpTo(finalSecond, true); fireLinesUpTo(finalSecond, true); emit('onFrame', st.matchSecond, st); emit('onState', st); emit('onEnd', st); }

    const pb = {
      play(){ if (disposed || st.ended) return; if (!st.playing){ st.playing = true; lastTs = 0; emit('onState', st); raf = root.requestAnimationFrame(frame); } },
      pause(){ if (!st.playing) return; st.playing = false; if (raf){ root.cancelAnimationFrame(raf); raf = 0; } emit('onState', st); },
      toggle(){ if (st.playing) pb.pause(); else pb.play(); },
      setSpeed(x){ st.speed = [1,2,4].includes(x)? x : 1; emit('onState', st); },
      seek(s){ s = Math.max(0, Math.min(finalSecond, s)); if (st.replay){ st.replay = null; emit('onReplay', null, st); } syncReplay(s); st.matchSecond = s; st.sceneSecond = s; curSeg = null; st.sinceCut = 0 /* a seek is a cut */; st.endHold = 0; { const sg = segAt(s); if (sg){ st.segA = sg.a; st.segB = sg.b; st.segFF = !!sg.ff; } } syncEventIndex(s); syncLineIndex(s); if (s>=finalSecond && !st.ended){ st.ended = true; st.playing = false; emit('onEnd', st); } else if (st.ended && s<finalSecond){ st.ended = false; } emit('onFrame', st.matchSecond, st); emit('onState', st); },
      skip(){ pb.pause(); st.matchSecond = finalSecond; finish(); },   // the official events still to come are emitted so the log is complete
      skipReplay(){ if (st.replay) endReplay(true); },   // (Stage D, D-c: at once; the clock, the score and the commentary are where they stood)
      replays(){ return map.replays; },
      replay(){ st.ended = false; st.endHold = 0; st.matchSecond = 0; st.sceneSecond = 0; curSeg = null; syncEventIndex(0); nextLine = 0; nextReplay = 0; emit('onState', st); emit('onFrame', 0, st); pb.play(); },
      state(){ return Object.assign({}, st); },
      timeMap(){ return map; },
      lines(){ return lines; },
      dispose(){ disposed = true; st.playing = false; if (raf){ root.cancelAnimationFrame(raf); raf = 0; } },
    };
    return pb;
  }

  // What the view should get ready for, asked on every frame. A view that paints its ground in tiles and recolours its
  // players' pictures wants to know a little ahead where the picture will jump to and when the stands will rise:
  //   wave    the match second of a goal within the next four seconds of the match (the stands rise as it goes in);
  //   target  the match second the next cut lands on: a cut inside this highlight within three and a half seconds (a
  //           restart, or the cut to the scorer 1.2 s after his goal), otherwise the start of the next highlight, from
  //           the last six seconds of this one and all through the fast-forward that leads to it;
  //   seg     the highlight that cut belongs to ({ a, b }), for the camera's choice of scale.
  // `at` is the match second being shown, `state` the playback state (segA, segB, segFF), `segsOf()` gives the
  // playback's segments. The match screen and the tests both ask this one function, so what is tested is what the
  // game does. (Until 17 November 2026 each had its own copy of the rule, the scorer's cut was asked of the scene at a
  // moment before the scene knows of one, and only the test told the view of a goal.)
  MD.lookAhead = function(scene, goalTimes, segsOf){
    const cuts = new Map(); let segs = null;
    const scorerCut = g => { if (!cuts.has(g)){ let cut = null; for (const d of [1.3, 1.6, 2.2]){ const c = scene.getSceneAt(g + d).celebration; if (c){ cut = c.cut; break; } } cuts.set(g, cut); } return cuts.get(g); };
    const look = function(at, state){
      state = state || {}; let wave, target, seg = null;
      let inner = !state.segFF && scene.cutTimes? scene.cutTimes.find(x => x > at + 0.05 && x < at + 3.5) : undefined;
      // (Stage Q, Q-b4: the camera's short cuts, to the linesman's flag or to a man coming off, and the cut back from each, are
      // got ready for like any other cut inside a highlight, so that the ground under them is not painted in the one frame)
      if (!state.segFF && scene.shots && scene.shots.length && QB4()){ let c; for (const s of scene.shots){ if (s.from > at + 3.5) break; for (const x of [s.from, s.to]) if (x > at + 0.05 && x < at + 3.5 && (c===undefined || x < c)) c = x; } if (c!==undefined && (inner===undefined || c < inner)) inner = c; }
      if (!state.segFF){
        const g = goalTimes.find(x => x > at - 1.5 && x < at + 4);
        if (g!==undefined && g > at) wave = g;
        const cut = g!==undefined? scorerCut(g) : null; if (cut!==null && cut > at + 0.05 && (inner===undefined || cut < inner)) inner = cut;
      }
      if (inner!==undefined){ target = inner + 0.02; seg = state.segA!==undefined? { a: state.segA, b: state.segB } : null; }
      else if (state.segB!==undefined && (state.segFF || state.segB - at < 6)){
        segs = segs || segsOf(); let nx = segs.find(g => g.a===state.segB);
        // (Stage Q, Q-b2: a fast-forward may come in pieces: a booking that is told and not shown opens a piece of its own on the
        // referee, with a cut. That cut is got ready for like any other, or a phone would paint its whole ground in the one frame.
        // A fast-forward is drawn without a highlight's choice of scale, so none is asked for it. With Q-b2 off there are no pieces)
        if (QB2()){ if (nx && ((nx.ff && !nx.notice) || nx.cut)) nx = segs.find(g => g.a===nx.b); if (nx && (!nx.ff || nx.notice)){ target = nx.a; seg = nx.notice? null : { a: nx.a, b: nx.b }; } }
        else { if (nx && (nx.ff || nx.cut)) nx = segs.find(g => g.a===nx.b);   // past the fast-forward (or a shoot-out's cut, B4 closeout), if one is still to come
          if (nx && !nx.ff){ target = nx.a; seg = { a: nx.a, b: nx.b }; } }
      }
      return { wave, target, seg };
    };
    look.scorerCut = scorerCut; return look;
  };

  MD.createPlayback = createPlayback; MD.buildTimeMap = buildTimeMap; MD.chancesOf = chancesOf; MD.linesOf = linesOf; MD.PLAYBACK_DEFAULTS = DEFAULTS; MD.QB2_PROGRAMME = Q; MD.qb2Pace = qb2Pace; MD.chanceValue = chanceValue;
})(typeof window!=='undefined'? window : globalThis);
