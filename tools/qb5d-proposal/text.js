'use strict';
// Stage Q, Q-b5d (UI14): THE PROPOSED TEXT MATCH, as a model for the proposal of 17 December 2026. NOT PART OF THE GAME (yet).
// Two things, both read only, from the watched match's own presentation (Matchday.capture and Matchday.withTimeline):
//   linesOf(p)        the lines the text match would show, each at the match second the watched match reaches it, made from the
//                     match's own events and their own words. Nothing is made up here: every line is an event the watched match
//                     shows, with the words its commentary already uses (event.say and event.text), and the score from the goals.
//   timing(p, lines)  the proposed real time: the clock runs at a steady rate, and stops for a short pause at the moments that
//                     matter. Returns { total, clock, pauses, rate, at: [real second of each line] }.
// The rules here are the proposal's, for John's decision; if he approves them they move into the game as they are.
// It runs in node (tools/qb5d-proposal/measure.js) and in the page (tools/qb5d-proposal/pictures.js), where it is window.QB5DT.
(function(root){
if (typeof module !== 'undefined' && !root.Matchday){ require(require('path').join(__dirname, '..', '..', 'src', 'matchday', 'schema.js')); }
const MD = root.Matchday, EV = MD.EVENT, P = MD.PERIODS;

// ---- the proposed timing (John, 16 December 2026, D5: "Approximately 50 seconds for a normal 90-minute match ... with a maximum
// target of around 60 seconds, excluding managerial decision time") ----
const TIMING = {
  perMinute: 0.30,      // real seconds per match minute: the ninety minutes' clock alone takes 27 s
  minPerMinute: 0.24,   // a match with a great deal in it runs its clock faster, down to this, before any pause is shortened towards its least
  cap: 58,              // an ordinary match is fitted inside this many seconds (the hold on the final whistle included)
  capExtra: 14,         // extra time may add this much to the cap (its thirty minutes and its whistles); a shoot-out is told kick by kick on top
  hold: 2.0,            // the final whistle stays on the screen before the result
  pause: {              // the clock stops this long on a line of this kind (and the least it may be shortened to in a crowded match)
    goal: [2.6, 2.0], nogoal: [2.2, 1.6], red: [2.2, 1.6], penalty: [1.4, 0.9], whistle: [1.2, 0.8], injury: [0.9, 0.5],
    booking: [0.7, 0.4], sub: [0.7, 0.4], save: [0.6, 0.3], chance: [0.4, 0.2], incident: [0.6, 0.3], appeal: [0.7, 0.4],
    sokick: [1.2, 1.2], soresult: [2.2, 2.2], offside: [0, 0], kickoff: [0.5, 0.3],
  },
};
// ---- the lines ----
function linesOf(p){
  const H = p.teams.home.id, team = id => id === H? p.teams.home : id === p.teams.away.id? p.teams.away : null, side = id => id === H? 'H' : id === p.teams.away.id? 'A' : null;
  const pl = id => { const x = p.players.find(y => y.id === id); return x? x.name : ''; };
  const goals = p.events.filter(e => e.type === EV.GOAL && !e.so && e.provenance === 'official');
  const scoreAt = t => { let h = 0, a = 0; for (const g of goals){ if ((g.confirmAt || g.matchSecond) <= t + 1e-6){ if (g.teamId === H) h++; else a++; } } return [h, a]; };
  const minute = e => e.minute || Math.min(e.matchSecond >= P.regulation.end? 120 : 90, Math.floor(e.matchSecond/60) + 1);
  const out = [], add = (e, kind, text, extra) => out.push(Object.assign({ t: e.matchSecond, min: minute(e), kind, text, side: side(e.teamId), eventId: e.id }, extra || {}));
  const ev = p.events;
  for (let i = 0; i < ev.length; i++){ const e = ev[i];
    switch (e.type){
      case EV.KICK_OFF: if (e.matchSecond < 1) add(e, 'kickoff', 'Kick-off.', { min: null }); break;   // (a restart after a goal speaks through the goal's line)
      case EV.SECOND_HALF: add(e, 'whistle', 'Second half under way.', { min: null }); break;
      case EV.HALF_TIME: { const s = scoreAt(e.matchSecond); add(e, 'whistle', `Half-time. ${p.teams.home.name} ${s[0]}, ${p.teams.away.name} ${s[1]}.`, { min: null }); break; }
      case EV.ET_START: add(e, 'whistle', e.matchSecond <= P.regulation.end + 1? 'Extra time.' : 'The second period of extra time.', { min: null }); break;
      case EV.ET_HALF: add(e, 'whistle', 'Half-time in extra time.', { min: null }); break;
      case EV.ET_END: { const s = scoreAt(e.matchSecond); add(e, 'whistle', `End of extra time. ${s[0]}-${s[1]}.`, { min: null }); break; }
      case EV.FULL_TIME: add(e, 'whistle', e.text || 'Full time.', { min: null, end: true }); break;
      case EV.PENALTIES: add(e, 'whistle', e.text || 'Penalties.', { min: null }); break;
      case EV.SHOOTOUT_SHOT: { const k = ev.slice(0, i).reverse().find(x => x.type === EV.SHOOTOUT_KICK); const sc = (e.fk && e.fk.score) || [0, 0];
        const w = e.outcome === 'goal'? 'scores' : e.outcome === 'saved'? 'saved' : e.outcome === 'woodwork'? (e.woodwork === 'bar'? 'off the bar' : 'off the post') : (e.miss === 'over'? 'over the bar' : 'wide');
        add(e, 'sokick', `${k && k.so && k.so.sudden? 'Sudden death. ' : ''}${pl(e.playerId)} (${(team(e.teamId) || {}).short || ''}): ${w}. Penalties ${sc[0]}-${sc[1]}.`, { min: null, so: true, scored: e.outcome === 'goal' }); break; }
      case EV.SHOOTOUT_RESULT: add(e, 'soresult', e.text, { min: null }); break;
      case EV.GOAL: { if (e.so || e.provenance !== 'official') break;
        if (e.confirmAt){ add(e, 'appeal', `${e.say? e.say + ' ' : ''}In the net, but the defenders appeal.`); break; }   // (the goal itself is told at the referee's decision)
        const s = scoreAt(e.matchSecond); add(e, 'goal', e.text || `${pl(e.playerId)} scores!`, { score: s }); break; }   // (the goal's own line names the scorer; the build-up line before it would name him twice)
      case EV.DECISION: if (e.decision === 'stands'){ const s = scoreAt(e.matchSecond); add(e, 'goal', `${e.text || 'The goal stands!'}`, { score: s }); } else if (e.text) add(e, 'appeal', e.text); break;
      case EV.NO_GOAL: add(e, 'nogoal', `${e.say? e.say + ' ' : ''}${e.text || 'NO GOAL.'}`); break;
      case EV.SHOT_SAVED: add(e, 'save', `${e.say? e.say + ' ' : ''}${e.text || 'Saved.'}`); break;
      case EV.SHOT_POST: add(e, 'chance', `${e.say? e.say + ' ' : ''}${e.text || 'Off the woodwork!'}`, { big: true }); break;
      case EV.SHOT_WIDE: case EV.SHOT_BLOCKED: add(e, 'chance', `${e.say? e.say + ' ' : ''}${e.text || ''}`.trim()); break;
      case EV.CARD: { const f = ev.slice(Math.max(0, i - 6), i).reverse().find(x => x.type === EV.FOUL && x.text && e.matchSecond - x.matchSecond < 30);
        const sent = e.card === 'red'? ev.slice(i + 1, i + 4).find(x => x.type === EV.SENT_OFF) : null;
        add(e, e.card === 'red'? 'red' : 'booking', [f && !f.setPiece? f.text : null, e.text, sent && sent.text].filter(Boolean).join(' ')); break; }
      case EV.FOUL: if (e.setPiece === 'pen' && e.text) add(e, 'penalty', `${e.text} Penalty!`); break;   // (a foul for a card is told with the card)
      case EV.INJURY: add(e, 'injury', e.text || `${pl(e.playerId)} is hurt.`); break;
      case EV.SUBSTITUTION: add(e, 'sub', e.text || `Substitution: ${pl(e.onId)} on for ${pl(e.playerId)}.`); break;
      case EV.OFFSIDE: add(e, 'offside', e.text || `Offside: ${pl(e.playerId)}.`); break;
      case EV.CONFRONTATION: case EV.APPEAL: case EV.CONSULT: if (e.text) add(e, e.type === EV.CONFRONTATION? 'incident' : 'appeal', e.text); break;
      default: break;
    }
  }
  return out;
}
// ---- the timing ----
function timing(p, lines, opts){
  const o = Object.assign({}, TIMING, opts || {}), half = !!(p.subs && p.subs.range && p.subs.range[1]), end = half? p.subs.range[1] : p.official.extra? P.extraTime.end : P.regulation.end;   // (half: a first half on its own, before the half-time team talk with the substitution rules on)
  const regulation = lines.filter(l => !l.so), so = lines.filter(l => l.so || l.kind === 'soresult');
  const minutes = end/60;
  const pausesAt = f => regulation.reduce((t, l) => { const pz = o.pause[l.kind] || [0, 0]; return t + (pz[1] + (pz[0] - pz[1])*f); }, 0);
  // ordinary match: fitted under the cap. First the clock runs faster (to minPerMinute), then the pauses shrink towards their least.
  let rate = o.perMinute, f = 1; const budget = half? (o.cap - o.hold)*end/P.regulation.end : o.cap + (p.official.extra? o.capExtra : 0) - o.hold;
  if (minutes*rate + pausesAt(1) > budget) rate = Math.max(o.minPerMinute, (budget - pausesAt(1))/minutes);
  if (minutes*rate + pausesAt(1) > budget){ const lo = pausesAt(0), hi = pausesAt(1); f = Math.max(0, Math.min(1, (budget - minutes*rate - lo)/Math.max(1e-9, hi - lo))); }
  const clock = minutes*rate, pauses = pausesAt(f), soTime = so.reduce((t, l) => t + (o.pause[l.kind] || [0])[0], 0);
  // the real second each line appears at
  const at = []; let real = 0, last = 0;
  for (const l of lines){ if (!l.so && l.kind !== 'soresult'){ real += Math.max(0, Math.min(l.t, end) - last)/60*rate; last = Math.max(last, Math.min(l.t, end)); } at.push(real); const pz = o.pause[l.kind] || [0, 0]; real += l.so || l.kind === 'soresult'? pz[0] : pz[1] + (pz[0] - pz[1])*f; }
  return { total: clock + pauses + soTime + (half? 0 : o.hold), clock, pauses: pauses + soTime, rate, shrink: f, at, hold: o.hold };
}
const api = { linesOf, timing, TIMING }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.QB5DT = api;
})(typeof window !== 'undefined'? window : globalThis);
