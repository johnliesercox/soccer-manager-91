// ============================================================================
//  Matchday: the text match (Stage Q, Q-b5d, UI14; John, 17 December 2026, 18:51, MATCHDAY-STAGE-Q-B5D-DECISIONS.md)
//  A third way to follow a match, beside watching it and the instant result. It tells the match the game has already
//  played: the week is played before it opens, by the same tap as the other two. It reads the presentation the
//  watched match is drawn from (Matchday.capture and Matchday.withTimeline: the match record and the football planned
//  from it) and nothing else, prepares no picture, draws no random number and saves nothing.
//
//  linesOf(p)          the lines it tells, each at the match second the watched match reaches it, in the words the
//                      watched match's commentary already uses (event.say, event.text). Every chance of the planned
//                      match is told (his D1, Option A), at the same minute and with the same outcome as in the
//                      watched match's timeline; routine offsides and smaller chances are dimmed.
//  timing(p, lines)    the real time: the clock runs steadily and stops briefly at the moments that matter; a crowded
//                      match is fitted inside 58 seconds; extra time and a shoot-out are told in full (his D4).
//  createTextPlayback(p, opts)   plays the lines out in real time: onLine(line, i), onClock(state), onEnd(). Pause,
//                      resume, 1x or 2x, and skip. Lines go out strictly in order, each exactly once, whatever is
//                      pressed (his requirement of 18:51); the speed is its own, independent of the watched match's.
//  The rules are those of the approved proposal (tools/qb5d-proposal/text.js, MATCHDAY-STAGE-Q-B5D-PROPOSAL.md).
// ============================================================================
(function(root){
  const MD = root.Matchday; const EV = MD.EVENT; const P = MD.PERIODS;
  const TIMING = {
    perMinute: 0.30,      // real seconds per match minute: the ninety minutes' clock alone takes 27 s
    minPerMinute: 0.24,   // a crowded match runs its clock faster, down to this, before any pause is shortened towards its least
    cap: 58,              // an ordinary match is fitted inside this many seconds (the hold on the final whistle included)
    capExtra: 14,         // extra time may add this much; a shoot-out is told kick by kick on top
    hold: 2.0,            // the final whistle (or half-time, for a first half on its own) stays on the screen before the button
    pause: {              // the clock stops this long on a line of this kind [usual, least in a crowded match]
      goal: [2.6, 2.0], nogoal: [2.2, 1.6], red: [2.2, 1.6], penalty: [1.4, 0.9], whistle: [1.2, 0.8], injury: [0.9, 0.5],
      booking: [0.7, 0.4], sub: [0.7, 0.4], save: [0.6, 0.3], chance: [0.4, 0.2], incident: [0.6, 0.3], appeal: [0.7, 0.4],
      sokick: [1.2, 1.2], soresult: [2.2, 2.2], offside: [0, 0], kickoff: [0.5, 0.3],
    },
    big: ['goal', 'nogoal', 'red', 'penalty', 'soresult'],   // the moments the board marks "Paused for the moment"
  };
  // ---- the lines ----
  function linesOf(p){
    const H = p.teams.home.id, team = id => id===H? p.teams.home : id===p.teams.away.id? p.teams.away : null, side = id => id===H? 'H' : id===p.teams.away.id? 'A' : null;
    const pl = id => { const x = p.players.find(y => y.id===id); return x? x.name : ''; };
    const goals = p.events.filter(e => e.type===EV.GOAL && !e.so && e.provenance==='official');
    const scoreAt = t => { let h = 0, a = 0; for (const g of goals){ if ((g.confirmAt || g.matchSecond) <= t + 1e-6){ if (g.teamId===H) h++; else a++; } } return [h, a]; };
    const minute = e => e.minute || Math.min(e.matchSecond >= P.regulation.end? 120 : 90, Math.floor(e.matchSecond/60) + 1);
    const out = [], add = (e, kind, text, extra) => out.push(Object.assign({ t: e.matchSecond, min: minute(e), kind, text, side: side(e.teamId), eventId: e.id }, extra || {}));
    const ev = p.events;
    for (let i = 0; i < ev.length; i++){ const e = ev[i];
      switch (e.type){
        case EV.KICK_OFF: if (e.matchSecond < 1) add(e, 'kickoff', 'Kick-off.', { min: null }); break;   // (a restart after a goal speaks through the goal's line)
        case EV.SECOND_HALF: add(e, 'whistle', 'Second half under way.', { min: null }); break;
        case EV.HALF_TIME: { const s = scoreAt(e.matchSecond); add(e, 'whistle', `Half-time. ${p.teams.home.name} ${s[0]}, ${p.teams.away.name} ${s[1]}.`, { min: null, half: true }); break; }
        case EV.ET_START: add(e, 'whistle', e.matchSecond <= P.regulation.end + 1? 'Extra time.' : 'The second period of extra time.', { min: null }); break;
        case EV.ET_HALF: add(e, 'whistle', 'Half-time in extra time.', { min: null }); break;
        case EV.ET_END: { const s = scoreAt(e.matchSecond); add(e, 'whistle', `End of extra time. ${s[0]}-${s[1]}.`, { min: null }); break; }
        case EV.FULL_TIME: add(e, 'whistle', e.text || 'Full time.', { min: null, end: true }); break;
        case EV.PENALTIES: add(e, 'whistle', e.text || 'Penalties.', { min: null, so: true, soStart: true }); break;
        case EV.SHOOTOUT_SHOT: { const k = ev.slice(0, i).reverse().find(x => x.type===EV.SHOOTOUT_KICK); const sc = (e.fk && e.fk.score) || [0, 0];
          const w = e.outcome==='goal'? 'scores' : e.outcome==='saved'? 'saved' : e.outcome==='woodwork'? (e.woodwork==='bar'? 'off the bar' : 'off the post') : (e.miss==='over'? 'over the bar' : 'wide');
          add(e, 'sokick', `${k && k.so && k.so.sudden? 'Sudden death. ' : ''}${pl(e.playerId)} (${(team(e.teamId) || {}).short || ''}): ${w}. Penalties ${sc[0]}-${sc[1]}.`, { min: null, so: true, scored: e.outcome==='goal', soScore: sc.slice() }); break; }
        case EV.SHOOTOUT_RESULT: add(e, 'soresult', e.text, { min: null, so: true }); break;
        case EV.GOAL: { if (e.so || e.provenance!=='official') break;
          if (e.confirmAt){ add(e, 'appeal', `${e.say? e.say + ' ' : ''}In the net, but the defenders appeal.`); break; }   // (the goal itself is told at the referee's decision)
          add(e, 'goal', e.text || `${pl(e.playerId)} scores!`, { score: scoreAt(e.matchSecond) }); break; }   // (the goal's own line names the scorer; its build-up line would name him twice)
        case EV.DECISION: if (e.decision==='stands') add(e, 'goal', e.text || 'The goal stands!', { score: scoreAt(e.matchSecond) }); else if (e.text) add(e, 'appeal', e.text); break;
        case EV.NO_GOAL: add(e, 'nogoal', `${e.say? e.say + ' ' : ''}${e.text || 'No goal.'}`); break;
        case EV.SHOT_SAVED: add(e, 'save', `${e.say? e.say + ' ' : ''}${e.text || 'Saved.'}`, { shot: true }); break;
        case EV.SHOT_POST: add(e, 'chance', `${e.say? e.say + ' ' : ''}${e.text || 'Off the woodwork!'}`, { big: true, shot: true }); break;
        case EV.SHOT_WIDE: case EV.SHOT_BLOCKED: add(e, 'chance', `${e.say? e.say + ' ' : ''}${e.text || ''}`.trim(), { shot: true }); break;
        case EV.CARD: { const f = ev.slice(Math.max(0, i - 6), i).reverse().find(x => x.type===EV.FOUL && x.text && e.matchSecond - x.matchSecond < 30);
          const sent = e.card==='red'? ev.slice(i + 1, i + 4).find(x => x.type===EV.SENT_OFF) : null;
          add(e, e.card==='red'? 'red' : 'booking', [f && !f.setPiece? f.text : null, e.text, sent && sent.text].filter(Boolean).join(' ')); break; }
        case EV.FOUL: if (e.setPiece==='pen' && e.text) add(e, 'penalty', `${e.text} Penalty!`); break;   // (a foul for a card is told with the card)
        case EV.INJURY: add(e, 'injury', e.text || `${pl(e.playerId)} is hurt.`); break;
        case EV.SUBSTITUTION: add(e, 'sub', e.text || `Substitution: ${pl(e.onId)} on for ${pl(e.playerId)}.`); break;
        case EV.OFFSIDE: add(e, 'offside', e.text || `Offside: ${pl(e.playerId)}.`); break;
        case EV.CONFRONTATION: case EV.APPEAL: case EV.CONSULT: if (e.text) add(e, e.type===EV.CONFRONTATION? 'incident' : 'appeal', e.text); break;
        default: break;
      }
    }
    return out;
  }
  // the end of what is told: a first half on its own ends at half-time; a match at full time or the end of extra time
  const endOf = p => (p.subs && p.subs.range && p.subs.range[1])? p.subs.range[1] : p.official.extra? P.extraTime.end : P.regulation.end;
  // ---- the timing ----
  function timing(p, lines, opts){
    const o = Object.assign({}, TIMING, opts || {}), half = !!(p.subs && p.subs.range && p.subs.range[1]), end = endOf(p), minutes = end/60;
    const timed = l => !l.so;   // the shoot-out is told kick by kick at its own fixed pace, after the clock has stopped
    const pausesAt = f => lines.reduce((t, l) => { if (!timed(l)) return t; const pz = o.pause[l.kind] || [0, 0]; return t + (pz[1] + (pz[0] - pz[1])*f); }, 0);
    let rate = o.perMinute, f = 1; const budget = half? (o.cap - o.hold)*end/P.regulation.end : o.cap + (p.official.extra? o.capExtra : 0) - o.hold;
    if (minutes*rate + pausesAt(1) > budget) rate = Math.max(o.minPerMinute, (budget - pausesAt(1))/minutes);
    if (minutes*rate + pausesAt(1) > budget){ const lo = pausesAt(0), hi = pausesAt(1); f = Math.max(0, Math.min(1, (budget - minutes*rate - lo)/Math.max(1e-9, hi - lo))); }
    // the real second each line appears at, and how long it holds the clock
    const at = [], dur = []; let real = 0, last = 0;
    for (const l of lines){ if (timed(l)){ const t = Math.min(l.t, end); real += Math.max(0, t - last)/60*rate; last = Math.max(last, t); }
      at.push(real); const pz = o.pause[l.kind] || [0, 0], d = timed(l)? pz[1] + (pz[0] - pz[1])*f : pz[0]; dur.push(d); real += d; }
    const clockEnd = real + Math.max(0, end - last)/60*rate*(lines.some(l => l.so)? 0 : 1);   // (any minutes after the last line run out before the hold)
    return { total: clockEnd + o.hold, end, rate, shrink: f, at, dur, hold: o.hold, half };
  }
  // the match second shown at real second r: the clock stands while a line holds it, and runs on to the next line's second
  function clockAt(lines, tm, r){
    let sec = 0, i = -1;
    while (i + 1 < lines.length && tm.at[i + 1] <= r + 1e-9) i++;
    if (i < 0) return Math.min(tm.end, r/tm.rate*60);
    const l = lines[i]; if (l.so) return tm.end;
    sec = Math.min(l.t, tm.end); const run = r - tm.at[i] - tm.dur[i];
    if (run > 0){ const next = lines.slice(i + 1).find(x => !x.so); sec = Math.min(next? Math.min(next.t, tm.end) : tm.end, sec + run/tm.rate*60); }
    return sec;
  }
  // ---- playing it out ----
  // from: a real second to begin at (the second half on its own begins just before its restart); the lines before it are sent first,
  // in order, marked earlier: true, so that the log holds them below as earlier commentary
  function createTextPlayback(p, opts){
    opts = opts || {}; const lines = linesOf(p), tm = timing(p, lines);
    const st = { playing: false, speed: 1, real: 0, ended: false, next: 0, skipped: false, matchSecond: 0, lines: lines.length, total: tm.total };
    const now = () => (root.performance && root.performance.now)? root.performance.now() : Date.now();
    let timer = 0, lastTs = 0, disposed = false;
    const emit = (name, ...a) => { const f = opts[name]; if (typeof f==='function') f(...a); };
    function sendUpTo(r, mark){ while (st.next < lines.length && tm.at[st.next] <= r + 1e-9){ const i = st.next++; emit('onLine', lines[i], i, mark || {}); } }
    function finish(){ if (st.ended) return; st.ended = true; st.playing = false; if (timer){ root.clearTimeout(timer); timer = 0; } st.matchSecond = tm.end; emit('onClock', state()); emit('onEnd', state()); }
    function tick(){ timer = 0; if (disposed || !st.playing) return; const t = now(), dt = Math.min(0.25, Math.max(0, (t - lastTs)/1000)); lastTs = t;
      st.real += dt*st.speed; sendUpTo(st.real); st.matchSecond = clockAt(lines, tm, st.real); emit('onClock', state());
      if (st.real >= tm.total && st.next >= lines.length){ finish(); return; }
      timer = root.setTimeout(tick, 40); }
    function state(){ const i = st.next - 1, l = i >= 0? lines[i] : null, paused = !!(l && TIMING.big.indexOf(l.kind) >= 0 && st.real < tm.at[i] + tm.dur[i] && !st.ended);
      return { playing: st.playing, speed: st.speed, real: st.real, total: tm.total, ended: st.ended, skipped: st.skipped, matchSecond: st.matchSecond, end: tm.end, half: tm.half, held: paused, told: st.next, lines: lines.length, so: !!(l && l.so) }; }
    if (opts.from){ st.real = Math.max(0, opts.from); sendUpTo(st.real, { earlier: true }); st.matchSecond = clockAt(lines, tm, st.real); }
    return {
      lines, timing: tm, state,
      play(){ if (disposed || st.ended || st.playing) return; st.playing = true; lastTs = now(); emit('onState', state()); tick(); },
      pause(){ if (!st.playing) return; st.playing = false; if (timer){ root.clearTimeout(timer); timer = 0; } emit('onState', state()); },
      toggle(){ if (st.playing) this.pause(); else this.play(); },
      setSpeed(s){ st.speed = s===2? 2 : 1; emit('onState', state()); },
      // skip: every line not yet told goes out now, in order, then the end (the score and the shoot-out's winner are told only now)
      skip(){ if (disposed || st.ended) return; st.skipped = true; if (timer){ root.clearTimeout(timer); timer = 0; } st.real = tm.total; sendUpTo(Infinity, { skipped: true }); finish(); },
      dispose(){ disposed = true; st.playing = false; if (timer){ root.clearTimeout(timer); timer = 0; } },
    };
  }
  // where the second half begins, in real seconds: just before its restart, so that the restart and the changes made at half-time
  // are told (a first half followed in text, or the team talk, has already been seen)
  function secondHalfFrom(p){ const lines = linesOf(p), tm = timing(p, lines); const i = lines.findIndex(l => l.t >= P.regulation.half && !l.half); return i < 0? 0 : Math.max(0, tm.at[i] - 0.05); }
  // a match's text-match length, for tools and tests
  MD.text = { TIMING, linesOf, timing, clockAt, createTextPlayback, secondHalfFrom, endOf };
})(typeof window!=='undefined'? window : globalThis);
