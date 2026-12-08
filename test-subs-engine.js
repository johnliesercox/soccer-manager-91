// Stage S, checkpoint S-a: the match engine with the substitution rules on (MATCHDAY-STAGE-S-PLAN.md, section 0).
// Record integrity, the order within a minute, no late equaliser with the rules on, substitutions (planned, conditional, at half-time, injury and
// keeper cover), the first half unchanged by anything decided at half-time, half-time changes not carried to later matches, a
// second match in the week starting from the first one's state, equal treatment, and the shoot-out's takers.
const E = require('./engine.js'); const S = E.CFG.SUBS;
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('  FAIL ' + m); } else if (!/^\s*\./.test(m)) console.log('  ok   ' + m); };
const was = S.on; S.on = true;
const spanOn = (sp, t) => sp && sp[0] < t && sp[1] >= t;

// ---------- 1. whole seasons with the rules on: every record consistent ----------
console.log('1. two seasons of three games with the rules on: every record consistent');
let recs = 0, bad = [], pens = 0, gkOff = 0, latesSeen = 0, injCovered = 0, unrated = 0, subGoals = 0;
for (const seed of [11, 12, 13]){
  const st = E.newGame({ seed, managers: ['Probe'], gameId: 't' + seed });
  ok(st.subs && st.subs.from===1, `. a new game has the rules from its first season (seed ${seed})`);
  while (st.season <= 2){ const res = E.advanceWeek(st);
    for (const m of res){ if (!m.S){ bad.push('no S record'); continue; } recs++; const sp = m.S.spans, T = m.S.total;
      const flag = why => { if (bad.length < 12) bad.push(`${m.home.name} v ${m.away.name} s${st.season}: ${why}`); else bad.push(why); };
      for (const s of m.scorers){ if (!spanOn(sp[s.p.id], s.min)) flag(`goal by ${s.p.name} at ${s.min} outside his time ${sp[s.p.id]}`); if (s.late){ latesSeen++; if (s.min!==90 || sp[s.p.id][0] >= 90) flag('late equaliser not at 90 by a man on then'); } if (sp[s.p.id][0] > 0) subGoals++; }
      for (const c of m.cards) if (!spanOn(sp[c.p.id], c.min)) flag(`card to ${c.p.name} at ${c.min} outside ${sp[c.p.id]}`);
      for (const i of m.S.injuries) if (!spanOn(sp[i.id], i.min)) flag(`injury at ${i.min} outside his time`);
      for (const s of [0, 1]){ const xi = s? m.xiA : m.xiH, ch = m.S.changes[s];
        if (ch.length > S.CHANGES) flag('more than two changes');
        const ids = xi.map(x => x.p.id); if (new Set(ids).size!==ids.length) flag('a man twice (returned)');
        for (const c of ch){ if (sp[c.on][0]!==c.min || sp[c.off][1]!==c.min) flag('a change not at its minute'); if (m.cards.some(k => k.type==='R' && k.p.id===c.off && k.min<=c.min)) flag('a man sent off was replaced'); if (c.why==='injury') injCovered++; }
        let mins = 0; for (const x of xi){ const d = sp[x.p.id][1] - sp[x.p.id][0]; if (d < 0 || d > T) flag('minutes out of range'); mins += d; } if (mins > 11*T) flag('more than eleven men\'s minutes');
        const end = m.S.end[s]; if (end.length && end.filter(x => x.slot==='GK').length!==1) flag('not exactly one keeper at the end');
        const reds = m.cards.filter(k => k.type==='R' && k.side===(s? 'A' : 'H')).length, uncovered = m.S.injuries.filter(i => i.side===(s? 'A' : 'H') && !ch.some(c => c.off===i.id)).length;
        if (end.length!==xi.filter(x => x.p && xi.length).length - ch.length - reds - uncovered) flag(`men at the end ${end.length} against ${xi.length} - ${ch.length} - ${reds} - ${uncovered}`);
        for (const k of m.cards) if (k.type==='R' && k.side===(s? 'A' : 'H') && xi.find(x => x.p.id===k.p.id).slot==='GK') gkOff++; }
      if (m.stats){ m.stats.as.forEach((a, i) => { if (a && !spanOn(sp[a], m.scorers[i].min)) flag('assist outside his time'); if (a===m.scorers[i].p.id) flag('assist to the scorer'); });
        for (const e of (m.stats.sp||[])){ const min = e[2]; for (const id of [e[3], e[7]]) if (id && sp[id] && !spanOn(sp[id], min)) flag(`set piece man outside his time (${min})`);
          if (e[8] && !spanOn(sp[e[8]], e[9] >= 0? m.cards[e[9]].min : min)) flag(`the man who gave it away outside his time (${min})`); }   // (he gave it away when his card was shown: the minute of the kick or the one before)
        if (m.stats.pk){ pens++; const endIds = new Set([...m.S.end[0], ...m.S.end[1]].map(x => x.p.id)); for (const k of m.stats.pk.k) if (!endIds.has(k[1])) flag('a shoot-out taker not on the pitch at the end'); }
        m.stats.r.forEach((r, i) => { const d = sp[r[0]][1] - sp[r[0]][0]; if (d < Math.min(S.RATING_MIN, T) && r[2]!==null) flag('a rating under 20 minutes'); if (d >= Math.min(S.RATING_MIN, T) && r[2]===null) flag('no rating over 20 minutes'); if (r[2]===null) unrated++; }); }
    } } }
ok(bad.length===0, `${recs} matches: every goal, card, injury, assist and set piece within its man's time on the pitch; at most two changes; nobody returns; the sent off never replaced; one keeper at the end; the men left add up` + (bad.length? ': ' + bad.slice(0, 6).join('; ') + (bad.length > 6? ` (and ${bad.length - 6} more)` : '') : ''));
// (Changed at the S-b closeout, as John decided on 8 December 2026 at 13:44: the rules-on engine no longer has today's fixed late
// equaliser, so where S-a checked that it came at 90 by a man on the pitch, this now checks that it never comes at all. The rules-off
// engine keeps it, and test-subs-off.js holds that engine's results unchanged.)
ok(latesSeen === 0, `no goal is awarded by today's late equaliser with the rules on (${latesSeen} seen); every goal comes from the minutes`);
ok(pens > 0, `every shoot-out kick by a man on the pitch at the end (${pens} shoot-outs)`);
ok(injCovered > 0 && unrated > 0 && subGoals > 0, `injuries covered from the bench (${injCovered}); substitutes too short a time on are unrated (${unrated}); goals by substitutes count (${subGoals})`);

// ---------- 2. single matches set up by hand ----------
console.log('2. single matches set up by hand');
const st = E.newGame({ seed: 21, managers: ['Probe'], gameId: 'one' }); const H = st.clubs[0], A = st.clubs[1];
const xiH = E.autoSelect(st, H), xiA = E.autoSelect(st, A), benchH = E.autoBench(st, H, xiH), benchA = E.autoBench(st, A, xiA);
const base = { xiH, xiA, comp: 'league', mech: { injuries: false, reds: false } };   // (no injury or dismissal getting in the way of the changes set up by hand)
const fwdH = xiH.filter(x => x.slot==='FWD')[0].p, midH = xiH.filter(x => x.slot==='MID')[0].p;
const keyOf = mp => JSON.stringify(mp.first);
// the first half is the same whatever is decided at half-time
const deciders = [null, { changes: [{ on: benchH[0].id, off: midH.id }] }, { formation: '4-3-3', plan: { m: 1, r: 1 } }, { changes: [{ on: benchH[0].id, off: fwdH.id }, { on: benchH[1].id, off: midH.id }], formation: '3-5-2' }];
let firsts = [], recsHT = [];
for (let i = 0; i < 6; i++){ const fx = [st.clubs[2*i], st.clubs[2*i + 1]]; const one = [];
  for (const d of [null, 'tactics', 'two']){ const mp = E.subsStart(st, fx[0], fx[1], { comp: 'league' }); const f0 = keyOf(mp);
    if (d==='tactics') E.subsHalfTime(mp, 0, { formation: '4-3-3', plan: { m: 1, r: 1 } }); if (d==='two'){ const b = mp.sides[0].bench, on = mp.sides[0].men.filter(x => x.off===null && x.slot!=='GK'); E.subsHalfTime(mp, 0, { changes: [{ on: b[0].id, off: on[1].p.id }, { on: b[1].id, off: on[2].p.id }] }); }
    const rec = E.subsFinish(mp); one.push({ f0, f1: keyOf(mp), first: JSON.stringify({ sc: rec.scorers.filter(s => s.min <= 45).map(s => [s.side, s.p.id, s.min]), cards: rec.cards.filter(c => c.min <= 45).map(c => [c.side, c.p.id, c.min, c.type]), inj: rec.S.injuries.filter(x => x.min <= 45) }), second: JSON.stringify([rec.S.rates[0].slice(46, 91), rec.S.rates[1].slice(46, 91)]) }); }
  firsts.push(one); }
ok(firsts.every(one => one.every(r => r.f0===one[0].f0 && r.f1===r.f0 && r.first===one[0].first)), 'the first half (its record, its statistics and its ratings) is identical under three different half-time decisions, in six matches, and nothing afterwards changes it');
ok(firsts.every(one => one[0].second!==one[1].second && one[0].second!==one[2].second), 'and the second half does change when the decisions change (the chances minute by minute)');
// half-time changes apply to that match only
{ const f0 = H.formation, t0 = JSON.stringify(H.tactics||null); const mp = E.subsStart(st, H, A, base); E.subsHalfTime(mp, 0, { formation: '3-5-2', plan: { m: 1, p: 1, r: 1, s: 1 } }); E.subsFinish(mp);
  ok(H.formation===f0 && JSON.stringify(H.tactics||null)===t0, 'a formation and plan changed at half-time leave the club\'s own formation and plan for later matches as they were'); }
// a planned change at a minute, with a condition, and one that lapses
{ const mk = planned => { const mp = E.subsStart(st, H, A, Object.assign({ plannedH: planned, benchH }, base)); return E.subsFinish(mp); };
  const r1 = mk([{ on: benchH[0].id, off: midH.id, minute: 60 }]);
  const c1 = r1.S.changes[0].find(c => c.why==='planned');
  ok(c1 && c1.min===60 && c1.on===benchH[0].id && r1.S.spans[benchH[0].id][0]===60 && r1.S.spans[midH.id][1]===60, 'a change planned for the 60th minute is made at the end of it: the substitute plays from the 61st');
  const r2 = mk([{ on: benchH[0].id, off: midH.id, minute: 60, cond: 'winning' }, { on: benchH[1].id, off: fwdH.id, minute: 70, cond: 'losing' }]);
  const g60 = r2.scorers.filter(s => s.min <= 60), w60 = g60.filter(s => s.side==='H').length > g60.filter(s => s.side==='A').length;
  const g70 = r2.scorers.filter(s => s.min <= 70), l70 = g70.filter(s => s.side==='H').length < g70.filter(s => s.side==='A').length;
  ok(!!r2.S.changes[0].find(c => c.min===60)===w60 && !!r2.S.changes[0].find(c => c.min===70)===l70 && r2.S.lapsed[0].length===(w60? 0 : 1) + (l70? 0 : 1), `a condition is judged at its minute: made if it holds (winning at 60: ${w60}; losing at 70: ${l70}), otherwise it lapses and says so`);
  ok(r2.S.lapsed[0].every(l => /condition was not met at/.test(l.why)), 'a lapsed change says why ("the condition was not met at 60")');
  const r3 = mk([{ on: benchH[0].id, off: midH.id, minute: 105 }]);
  ok(r3.S.total===90 && r3.S.lapsed[0].length===1 && r3.S.lapsed[0][0].why==='no extra time', 'a change for the 105th minute lapses ("no extra time") when there is none');
  let et = null; for (let i = 0; i < 40 && !et; i++){ const a = st.clubs[20 + i], b = st.clubs[21 + i], xa = E.autoSelect(st, a), xb = E.autoSelect(st, b), ba = E.autoBench(st, a, xa), off = xa.find(x => x.slot==='MID').p;
    const mp = E.subsStart(st, a, b, { xiH: xa, xiA: xb, knockout: true, comp: 'cup', benchH: ba, mech: base.mech, plannedH: [{ on: ba[0].id, off: off.id, minute: 100 }] }); const r = E.subsFinish(mp); if (r.S.total===120) et = r; }
  ok(et && et.S.changes[0].some(c => c.min===100 && c.why==='planned'), 'in a tie that goes to extra time a change planned for the 100th minute is made then, within the same two changes');
  const r4 = mk([{ on: benchH[0].id, off: midH.id, cond: { fitBelow: 70 } }]);
  const c4 = r4.S.changes[0].find(c => c.why==='planned'); ok(!c4 || c4.min >= S.CONDITIONAL_FROM, 'a change on a condition with no minute is looked at from the 46th minute');
  const two = mk([{ on: benchH[0].id, off: midH.id, minute: 50 }, { on: benchH[1].id, off: fwdH.id, minute: 55 }]);
  ok(two.S.changes[0].filter(c => c.why==='planned').length + two.S.changes[0].filter(c => c.why!=='planned').length <= 2, 'never more than two changes, planned and injury cover together'); }
// equal treatment: the same decision through the week's hook and by hand gives the same match
{ const d = { changes: [{ on: benchH[0].id, off: midH.id }], plan: { r: -1 } };
  const a = E.subsStart(st, H, A, Object.assign({ benchH }, base)); E.subsHalfTime(a, 0, d); const ra = E.subsFinish(a);
  const b = E.subsStart(st, H, A, Object.assign({ benchH, halfTime: (mp, s) => s===0? d : null }, base)); for (const s of [0, 1]){ const x = b.opts.halfTime(b, s); if (x) E.subsHalfTime(b, s, x); } const rb = E.subsFinish(b);
  const sig = r => JSON.stringify([r.gH, r.gA, r.scorers.map(s => [s.p.id, s.min]), r.cards.map(c => [c.p.id, c.min]), r.S.changes]);
  ok(sig(ra)===sig(rb), 'the same decisions give the same match whichever way they reach the engine (the engine does not know who made them)'); }
// the half-time view: own side in full, the other side public only
{ const mp = E.subsStart(st, H, A, Object.assign({ benchH, benchA, plannedA: [{ on: benchA[0].id, off: xiA[5].p.id, minute: 70 }] }, base)); const v = E.subsHalfTimeView(mp, 0);
  ok(v.mine.players.every(p => typeof p.condition==='number' && 'rating' in p && 'booked' in p && 'knock' in p && 'outOfPosition' in p) && v.mine.benchLeft.length===2 && v.mine.changesLeft===2, 'the half-time view gives each of his men\'s condition, first-half rating, booking, knock and position, his bench and changes left');
  ok(!('players' in v.theirs) && !('planned' in v.theirs) && !('plan' in v.theirs) && JSON.stringify(v.theirs).indexOf('condition')<0, 'of the other side only what is public: goals, cards, injuries, changes made and the named substitutes; no fitness, plan or planned changes'); }
// a keeper sent off, and one injured, with and without a substitute keeper
{ let seenOff = 0, ok1 = true; for (let i = 0; i < 2500 && seenOff < 6; i++){ const a = st.clubs[i % 60], b = st.clubs[(i*7 + 3) % 60]; if (a===b) continue;
    st.week = 1 + (i % 40); const mp = E.subsStart(st, a, b, { comp: 'league:' + i }); const r = E.subsFinish(mp);
    for (const s of [0, 1]){ const k = s? 'A' : 'H', xi = s? r.xiA : r.xiH; const red = r.cards.find(c => c.type==='R' && c.side===k && xi.find(x => x.p===c.p).slot==='GK'); if (!red) continue; seenOff++;
      const after = r.S.changes[s].filter(c => c.min >= red.min); if (after.some(c => c.off===red.p.id)) ok1 = false; if (r.S.end[s].filter(x => x.slot==='GK').length!==1) ok1 = false; } }
  st.week = 1; ok(ok1, `a keeper sent off is never replaced and the side ends with one man in goal (${seenOff} seen)`); }

// ---------- 3. a week with a domestic and a European match ----------
console.log('3. a week with a domestic and a European match');
{ const g = E.newGame({ seed: 31, managers: ['Probe'], gameId: 'eu' }); let checked = 0, wrong = 0, inj = 0;
  while (g.season <= 2 && checked < 40){ const wk = g.week, es = E.euroSlot(wk); const before = {}; for (const id in g.players) before[id] = { f: g.players[id].fitness, i: g.players[id].injury };
    const res = E.advanceWeek(g); if (!es || es.final) continue;
    for (const eu of res.filter(m => m.euro)){ for (const s of [0, 1]){ const club = s? eu.away : eu.home; const dom = res.find(m => !m.euro && (m.home===club || m.away===club)); if (!dom) continue; checked++;
        const dside = dom.home===club? 0 : 1, dmen = dside? dom.xiA : dom.xiH, mp = eu._mp, men = mp.sides[s].men;
        for (const x of men){ if (x.on > 0) continue; const id = x.p.id, d = dmen.find(y => y.p.id===id); const injured = dom.S.injuries.some(z => z.id===id);
          if (injured){ inj++; wrong++; }
          if (d){ const sp = dom.S.spans[id], cost = 7 + (dom.S.press[dside]>0? E.CFG.TACTICS.PRESS_FIT_HI : dom.S.press[dside]<0? -E.CFG.TACTICS.PRESS_FIT_LO : 0), want = Math.min(100, Math.max(30, before[id].f - Math.round(cost*(sp[1]-sp[0])/dom.S.total))); if (x.fit0!==want) wrong++; }
          else if (x.fit0!==before[id].f) wrong++; } } } }
  ok(checked > 0 && wrong===0, `the European match starts from the domestic one's state: fitness spent, and nobody injured in it plays (${checked} sides checked)`); }

// ---------- 4. S-b: playing time and fatigue at the exact minute; extra time consistent everywhere ----------
console.log('4. playing time and fatigue at the exact minute of a change, an injury or a dismissal; extra time consistent');
{ const g = E.newGame({ seed: 51, managers: ['Probe'], gameId: 'acc' }); const H = g.clubs[2], A = g.clubs[3]; const F = S.FATIGUE;
  const xh = E.autoSelect(g, H), xa = E.autoSelect(g, A), bh = E.autoBench(g, H, xh), mid = xh.find(x => x.slot === 'MID').p;
  const mp = E.subsStart(g, H, A, { xiH: xh, xiA: xa, benchH: bh, plannedH: [{ on: bh[0].id, off: mid.id, minute: 60 }], plannedA: [], mech: { injuries: false, reds: false }, comp: 'acc', noAI: true });
  const r = E.subsFinish(mp), sd = mp.sides[0], out = sd.men.find(x => x.p === mid), inn = sd.men.find(x => x.p === bh[0]);
  const rate = (slot, fit) => (F[slot]||F.MID)*(1 + F.PRESS*sd.plan.r)*(1 + F.FIT*Math.max(0, 90 - fit)/30);
  ok(r.S.spans[mid.id][1] === 60 && r.S.spans[bh[0].id][0] === 60 && r.S.spans[bh[0].id][1] === 90, 'a change at the 60th minute: the man going off played 60 minutes, the substitute 30');
  ok(Math.abs(out.f - 60*rate('MID', out.fit0)) < 1e-9 && Math.abs(inn.f - 30*rate(inn.slot, inn.fit0)) < 1e-9, 'his fatigue counts the 60th minute, which he played; the substitute\'s starts with the 61st');
  let seen = { injured: 0, sent: 0 }, okAll = true;
  for (let i = 0; i < 400 && (seen.injured < 20 || seen.sent < 10); i++){ const a1 = g.clubs[i % 60], b1 = g.clubs[(i*7 + 1) % 60]; if (a1 === b1) continue; g.week = 1 + i % 40;
    const m2 = E.subsStart(g, a1, b1, { comp: 'acc:' + i, noAI: true, mech: { halftime: false } }); const r2 = E.subsFinish(m2);
    for (const sd2 of m2.sides) for (const x of sd2.men){ if (x.why !== 'injured' && x.why !== 'sent off') continue; if (x.why === 'injured') seen.injured++; else seen.sent++;
      const want = (x.off - x.on)*(F[x.slot]||F.MID)*(1 + F.PRESS*sd2.plan.r)*(1 + F.FIT*Math.max(0, 90 - x.fit0)/30); if (Math.abs(x.f - want) > 1e-9 && sd2.plan.r === sd2.plan0.r) okAll = false; if (r2.S.spans[x.p.id][1] !== x.off) okAll = false; } }
  g.week = 1; ok(okAll && seen.injured > 0 && seen.sent > 0, `an injured man (${seen.injured}) and a man sent off (${seen.sent}) are credited with the minutes up to the one they left in, and tire through it`); }
{ let et = 0, level = 0, bad = []; const g = E.newGame({ seed: 52, managers: ['Probe'], gameId: 'et' });
  while (g.season <= 2){ for (const m of E.advanceWeek(g)){ if (!m.extra) continue; et++;
      const etH = m.scorers.filter(s => s.et && s.side === 'H').length, etA = m.scorers.filter(s => s.et && s.side === 'A').length, h = m.scorers.filter(s => s.side === 'H').length, a = m.scorers.filter(s => s.side === 'A').length;
      if (h !== m.gH || a !== m.gA) bad.push('score and scorers differ');
      if (m.extra.startsWith('pens') && etH === etA && etH > 0) level++;
      if (m.extra.startsWith('pens') && !(m.stats && m.stats.pk)) bad.push('no shoot-out recorded');
      if (m.euro && m.euro.leg === 2 && m.agg){ const t = [m.agg.a, m.agg.b]; if (m.extra.startsWith('pens') && t[0] !== t[1]) bad.push('penalties with the aggregate not level'); }
      if (m.cup && !m.euro){ const hw = m.gH > m.gA || m.extra === 'pens-H'; if (m.extra.startsWith('pens') && m.gH !== m.gA) bad.push('penalties with the score not level'); void hw; } } }
  ok(et > 0 && bad.length === 0, `extra time (${et} ties): the score is its scorers, goals in a level extra time count (${level} ties went to penalties with goals in extra time), the shoot-out is recorded, and penalties only follow a level score or aggregate` + (bad.length? ': ' + bad.slice(0, 3).join('; ') : '')); }

S.on = was;
console.log(`\n${checks} checks, ${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
