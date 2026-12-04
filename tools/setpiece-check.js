'use strict';
// What must never be true of the record of penalties, direct free kicks and the shoot-out (milestone 4, stage B1;
// MATCHDAY-STAGE-B.md). One settled match in, a list of what is wrong with its record out (empty when nothing is).
// It is written apart from the engine on purpose and reads only the record and the match's official facts: it does not use
// the engine's own rules to check the engine. tools/setpiece-balance.js and test-setpieces.js both use it.
//
//   const { checkMatch, referee } = require('./tools/setpiece-check.js');
//   checkMatch(m)      m: a match as the engine settles it (m.stats written). Returns [] or a list of plain sentences.
//   referee(kicks, first, eligible)   the laws of the shoot-out as they stood in 1991, applied to a list of kicks
const AREA_DEEP = 16.5, AREA_HALF = 20.16;      // the penalty area: 16.5 metres deep, 20.16 either side of the middle of the goal

// The shoot-out by the laws of 1991. kicks: [[side, taker, outcome]], first: the side that kicked first, eligible: [ids, ids].
// Returns { ok, why, score, winner }. It stops at the first thing that is wrong.
function referee(kicks, first, eligible){
  const sc = [0, 0], n = [0, 0], taken = [new Set(), new Set()]; let over = false;
  for (let i = 0; i < kicks.length; i++){ const [s, id, o] = kicks[i];
    if (over) return { ok: false, why: 'a kick was taken after the shoot-out was decided' };
    if (s !== (i % 2 === 0? first : 1 - first)) return { ok: false, why: 'the sides did not kick in turn' };
    if (!eligible[s].includes(id)) return { ok: false, why: 'a kick by a player who was not on the pitch at the end' };
    if (taken[s].has(id)){ if (taken[s].size < eligible[s].length) return { ok: false, why: 'a second kick before all of his side had kicked' }; taken[s].clear(); }
    taken[s].add(id); n[s]++; if (o === 0) sc[s]++;
    if (n[0] <= 5 && n[1] <= 5 && !(n[0] === 5 && n[1] === 5)){ if (sc[0] > sc[1] + (5 - n[1]) || sc[1] > sc[0] + (5 - n[0])) over = true; }
    else if (n[0] === n[1] && sc[0] !== sc[1]) over = true; }
  if (!over) return { ok: false, why: 'the kicks stop before the shoot-out is decided' };
  return { ok: true, score: sc, winner: sc[0] > sc[1]? 0 : 1, kicks: n }; }

function checkMatch(m){
  const bad = [], S = m.stats; if (!S) return ['no record']; const E = S.sp;
  const pens = m.extra === 'pens-H' || m.extra === 'pens-A';
  if (!Array.isArray(E)) return ['no list of penalties and free kicks'];
  const xi = [m.xiH, m.xiA], ids = xi.map(l => new Set(l.map(x => x.p.id))), slot = {}; for (const l of xi) for (const x of l) slot[x.p.id] = x.slot;
  const redMin = {}; for (const c of m.cards) if (c.type === 'R') redMin[c.p.id] = c.min;
  const on = (id, min) => redMin[id] === undefined || redMin[id] > min;
  const goalAt = {}; for (const k of m.scorers) goalAt[k.min] = (goalAt[k.min] || 0) + 1;
  const row = {}; S.r.forEach(r => row[r[0]] = r); const scored = {}; for (const k of m.scorers) scored[k.p.id] = (scored[k.p.id] || 0) + 1;
  const usedGoal = new Set(), usedCard = new Set(), savedOf = {}, offOf = {}, team = [[0, 0], [0, 0]]; let last = -1, lastMin = -9;
  for (const e of E){ const [kind, s, min, taker, o, goal, why, fouled, fouler, card, x, y, aim, dive, how] = e, d = 1 - s, name = (kind === 1? 'a penalty' : 'a free kick');
    if (e.length !== 15 || e.some(v => typeof v !== 'number' || v !== Math.round(v))) bad.push('an event that is not fifteen whole numbers');
    if (kind !== 1 && kind !== 2) bad.push('an event of no known kind'); if (s !== 0 && s !== 1) bad.push('an event for no side');
    if (!(min >= 1 && min <= (m.extra? 120 : 90))) bad.push(name + ' outside the match\'s minutes');
    if (min < last) bad.push('events out of the order of their minutes'); if (min - lastMin < 2) bad.push('two events within a minute of each other'); last = min; lastMin = min;
    if (!ids[s].has(taker)) bad.push(name + ' taken by a player not in that side'); if (!on(taker, min)) bad.push(name + ' taken by a player already sent off');
    if (!(o >= 0 && o <= (kind === 1? 3 : 4))) bad.push(name + ' with an outcome it cannot have');
    if (o === 0){ const k = m.scorers[goal];
      if (!k || usedGoal.has(goal)) bad.push(name + ' goal that is no goal of the match, or one noted twice'); else { usedGoal.add(goal);
        if (k.p.id !== taker) bad.push(name + ' goal not taken by its official scorer'); if (k.min !== min) bad.push(name + ' goal not in its official minute'); if ((k.side === 'H'? 0 : 1) !== s) bad.push(name + ' goal for the wrong side');
        if (S.as[goal] !== 0) bad.push(name + ' goal that has an assist'); if (goalAt[min] > 1 || goalAt[min - 1]) bad.push(name + ' goal with another goal in its minute or the minute before'); } }
    else { if (goal !== -1) bad.push(name + ' not scored that names a goal'); if (goalAt[min] || goalAt[min - 1]) bad.push(name + ' not scored in a goal\'s minute or the minute after one');
      if (o === 1) savedOf[taker] = (savedOf[taker] || 0) + 1; else offOf[taker] = (offOf[taker] || 0) + 1; team[s][o === 1? 0 : 1]++; }
    if (!ids[d].has(fouler)) bad.push(name + ' given away by a player not in the other side');
    if (card >= 0){ const c = m.cards[card];
      if (!c || usedCard.has(card)) bad.push(name + ' tied to no card, or to one already tied'); else { usedCard.add(card);
        if (c.p.id !== fouler) bad.push(name + ' whose card is not the fouler\'s'); if ((c.side === 'H'? 0 : 1) !== d) bad.push(name + ' whose card is its own side\'s');
        if (!(c.min === min || (o === 0 && c.min === min - 1))) bad.push(name + ' whose card is at another time');
        if (redMin[fouler] !== undefined && redMin[fouler] < c.min) bad.push(name + ' given away by a player already sent off'); } }
    else { if (card !== -1) bad.push('a card that is neither a place nor none'); if (!on(fouler, min)) bad.push(name + ' given away by a player already sent off'); }
    if (m.cards.some((c, j) => c.min === min && j !== card)) bad.push(name + ' sharing its minute with a card that is not its own');
    if (!(why >= 0 && why <= 2)) bad.push(name + ' for no known reason'); if (why === 2 && (kind !== 1 || slot[fouler] !== 'GK')) bad.push('"the goalkeeper brought him down" where it was not a penalty or not the goalkeeper');
    if (why === 1){ if (fouled !== 0) bad.push('handball with a player fouled'); if (kind === 1 && slot[fouler] === 'GK') bad.push('a penalty for handball by the goalkeeper'); }
    else { if (!ids[s].has(fouled)) bad.push(name + ' for a foul on a player not in that side'); else if (!on(fouled, min)) bad.push(name + ' for a foul on a player already sent off'); }
    if (kind === 2 && slot[fouler] === 'GK') bad.push('a free kick outside the area given away by the goalkeeper');
    const inside = x >= 0 && x <= AREA_DEEP && Math.abs(y) <= AREA_HALF;
    if (kind === 1 && !inside) bad.push('a penalty for a foul outside the area'); if (kind === 2 && (inside || x < 0 || Math.hypot(x, y) > 35 || Math.abs(y) > 34)) bad.push('a free kick at goal from inside the area or from nowhere on the pitch');
    if (o <= 1? !(aim >= 0 && aim <= 5) : !(aim >= 0 && aim <= 2)) bad.push(name + ' aimed nowhere'); if (!(dive >= 0 && dive <= 2)) bad.push('a goalkeeper who did nothing known');
    if (o === 1 && dive !== aim % 3) bad.push('a save by a goalkeeper who went the other way'); if (o === 4 && kind !== 2) bad.push('a penalty into a wall');
    if (kind === 1? how !== 0 : !(how >= 1 && how <= 3)) bad.push(name + ' struck in no known way'); }
  // within the shots that were recorded
  for (const id in savedOf){ const r = row[id]; if (!r || savedOf[id] > r[4] - (scored[id] || 0)) bad.push('more saved penalties and free kicks than a player\'s shots on target that were not goals'); }
  for (const id in offOf){ const r = row[id]; if (!r || offOf[id] > r[3] - r[4]) bad.push('more missed penalties and free kicks than a player\'s shots off target'); }
  for (const s of [0, 1]){ const g = s? m.gA : m.gH; if (team[s][0] > S.so[s] - g) bad.push('more saved than a side\'s shots on target that were not goals'); if (team[s][1] > S.sh[s] - S.so[s]) bad.push('more missed than a side\'s shots off target'); }
  // the shoot-out
  if (pens !== !!S.pk) bad.push(pens? 'a tie settled on penalties with no shoot-out recorded' : 'a shoot-out recorded for a match that had none');
  if (S.pk){ const P = S.pk, eligible = xi.map(l => l.filter(x => redMin[x.p.id] === undefined).map(x => x.p.id)), R = referee(P.k, P.f, eligible);
    if (!R.ok) bad.push('the shoot-out: ' + R.why); else { if (R.winner !== (m.extra === 'pens-H'? 0 : 1)) bad.push('the shoot-out is won by the side that officially lost'); if (R.score[0] !== P.s[0] || R.score[1] !== P.s[1]) bad.push('the shoot-out score is not the count of its kicks'); }
    for (const k of P.k){ if (k.length !== 5 || !(k[2] >= 0 && k[2] <= 3)) bad.push('a shoot-out kick that is not five numbers or has no known outcome'); if (k[2] === 1 && k[4] !== k[3] % 3) bad.push('a shoot-out save by a goalkeeper who went the other way'); } }
  return bad; }
module.exports = { checkMatch, referee, AREA_DEEP, AREA_HALF };
