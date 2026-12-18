// Stage S, checkpoint S-c: saved games from earlier builds (MATCHDAY-STAGE-S-PLAN.md, section 7.4; John, 8 December 2026, 15:17,
// section 5). A game is started in an earlier build's engine (kept byte for byte in legacy/), played to the middle of a season and
// saved as that build saved it. The save is loaded into this build with the substitution rules on. Checked:
//   - it upgrades to format 5 with the rules starting at its next season, and nothing else in it changes;
//   - the rest of the season plays exactly as it does with the rules off (no result, balance, statistic, record or random number
//     differs; the one line of news that announces the rules at the turn of the season is the only addition);
//   - the next season is played with the rules on, and the news says so once;
//   - a save from the S-b closing build (legacy/engine.s-b-closed.js, commit 5517b6a) plays out its season exactly as that build
//     itself plays it.
// (The copy kept of the old save before it is written over, and a browser that refuses that copy, are checked through the page in
// test-subs-ui.js.)
// CHANGED AT Q-b5e (John, 18 December 2026, 11:22): this suite holds the engine to older engines or to references recorded before the
// approved Q-b5e rules, so it runs with those five rules off (tools/rules-qb5d.js), as it already does for earlier approved changes.
// test-qb5e.js part 0 proves that switched off the engine is the Q-b5d engine in every field; the rules are held by test-qb5e.js.
const E = require('./tools/rules-qb5d.js')(require('./engine.js'));
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('  FAIL ' + m); } else console.log('  ok   ' + m); };
const canon = v => Array.isArray(v)? '[' + v.map(canon).join(',') + ']' : v && typeof v==='object'? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v===undefined? null : v);
const savedBy = (L, g) => JSON.stringify(Object.assign({}, g, { lastResults: null, lastWeek: null, v: L.SAVE_VERSION, clubs: g.clubs.map(c => Object.assign({}, c, { xi: null })) }));
const NEWS = 'From this season two substitutes may be named';
// (Stage D, D-a, a justified change, MATCHDAY-STAGE-D-A.md: the officials' record, os and the first half's inc, is left out too; the older builds
// compared here have none, and test-incidents.js and test-subs-on.js show it changes nothing else)
// (Stage D, D-b, a justified change: D-b's record of appeals, consultations and confrontations, `dr`, is left out wherever D-a's `os` is: the older references have neither)
const strip = st => { const o = JSON.parse(JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null, clubs: st.clubs.map(c => Object.assign({}, c, { xi: null })) }), (k, v) => ((k === 'os' || k === 'inc' || k === 'dr') && Array.isArray(v))? undefined : v));
  // (the rules' own fields; a game's name, which loading gives a game saved before games had one from the clock; and the news
  // line announcing the rules, with the oldest line it pushes off the end of a full list of 40)
  delete o.subs; delete o.v; delete o.gameId; const clean = a => Array.isArray(a)? a.filter(n => !(n && typeof n.text==='string' && n.text.startsWith(NEWS))).slice(0, 39) : a; o.news = clean(o.news); for (const m of o.managers||[]) m.news = clean(m.news); return canon(o); };
const SOURCES = [
  ['1.0.4', 'legacy/engine.v104.js'], ['1.7.1 (the live game, 1.7.0 with the hair fix)', 'legacy/engine.v171.js'], ['1.8.0 release candidate', 'legacy/engine.v180.js'],
  ['milestone 2 (training)', 'legacy/engine.training5.js'], ['milestone 3 (ratings)', 'legacy/engine.milestone3.js'], ['milestone 4 before Stage S', 'legacy/engine.pre-stage-s.js'], ['the S-b closing build', 'legacy/engine.s-b-closed.js'],
];
let n = 0;
for (const [name, file] of SOURCES){
  n++; console.log(`${n}. a save from ${name}`);
  const L = require('./' + file); if (L.CFG.SUBS) L.CFG.SUBS.on = false;
  const managers = n % 2? ['John'] : ['Ann', 'Bob'], g = L.newGame({ seed: 900 + n, managers, gameId: 'mig' + n });
  for (let w = 0; w < 17 + n; w++) L.advanceWeek(g);
  const save = savedBy(L, g), season = g.season, from = JSON.parse(save).v || 1;
  // with the rules off, and with them on, from the same numbers
  const run = on => { E.CFG.SUBS.on = on; E.seedRng(4242 + n); const st = E.restore(JSON.parse(save)); const weeks = [strip(st)]; const first = { v: st.v, subs: st.subs && Object.assign({}, st.subs) };
    while (st.season===season) { E.advanceWeek(st); weeks.push(strip(st)); } return { st, weeks, first }; };
  const off = run(false), on = run(true);
  ok(off.first.v===4 && !off.first.subs, `with the rules off it loads as format 4 and gains nothing (it was format ${from})`);
  ok(on.first.v===5 && on.first.subs && on.first.subs.from===season + 1 && on.first.subs.told===false, `with the rules on it becomes format 5, the rules to start at season ${season + 1}`);
  ok(on.weeks[0]===off.weeks[0], 'the upgrade changes nothing else in the game');
  const k = on.weeks.findIndex((x, i) => x!==off.weeks[i]);
  ok(k < 0 && on.weeks.length===off.weeks.length, `the rest of season ${season} (${on.weeks.length - 1} weeks) plays exactly as with the rules off` + (k < 0? '' : `: first differs after week ${k}`));
  const st = on.st, said = mg => ((st.managers[st.cur]===mg? st.news : mg.news)||[]).filter(x => x.text.startsWith(NEWS)).length;
  ok(st.season===season + 1 && E.subsOn(st) && st.subs.told===true && E.activeManagers(st).every(mg => said(mg)===1), `season ${season + 1} begins with the rules on, and every manager is told once`);
  E.CFG.SUBS.on = true; let withS = 0, matches = 0; for (let w = 0; w < 3; w++){ const r = E.advanceWeek(st); for (const m of r){ matches++; if (m.S) withS++; } }
  ok(matches > 0 && withS===matches && E.activeManagers(st).every(mg => said(mg)===1), `its first three weeks are played under the rules (${withS} of ${matches} matches), and the news is not repeated`);
  if (file.includes('s-b-closed')){
    E.CFG.SUBS.on = true; E.seedRng(77); const a = E.restore(JSON.parse(save)); L.seedRng(77); const b = L.restore(JSON.parse(save)); let same = true, w = 0;
    while (b.season===season){ L.advanceWeek(b); E.advanceWeek(a); w++; const x = strip(a), y = strip(b); if (x!==y){ same = false; break; } }
    ok(same, `loaded with the rules on, it plays the rest of its season (${w} weeks) exactly as the S-b closing build itself does`);
  }
}
console.log(`\n${checks} checks, ${fails? fails + ' FAILURES' : 'all passed'}`); process.exit(fails? 1 : 0);
