// Stage S, checkpoint S-c: performance of the week in two steps (John, 8 December 2026, 15:17, section 6). Engine only:
//   - the time a week takes with the rules off, with the rules on in the S-b closing engine (one step), and with the rules on at
//     S-c (two steps), for one, two and four managers; and in weeks with a domestic and a European round
//   - the time of each step: the first halves (step 1) and the second halves with everything after them (step 2)
//   - the size of the saved game before kick-off and at half-time, as text and packed (gzip, as the page packs it), and the time
//     to save it (to text) and to load it (from text, then restore)
//   node tools/subs-perf.js [--seasons 2]
const path = require('path'), zlib = require('zlib');
const args = process.argv.slice(2), SEASONS = +(args[args.indexOf('--seasons') + 1] || 2);
const E = require(path.join(__dirname, '..', 'engine.js')), B = require(path.join(__dirname, '..', 'legacy', 'engine.s-b-closed.js'));
const now = () => Number(process.hrtime.bigint())/1e6;
const ser = st => JSON.stringify(Object.assign({}, st, { lastResults: null, lastWeek: null, clubs: st.clubs.map(c => Object.assign({}, c, { xi: null })) }));
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length? b[b.length >> 1] : 0; };
const avg = a => a.length? a.reduce((x, y) => x + y, 0)/a.length : 0;
for (const managers of [['John'], ['Ann', 'Bob'], ['Ann', 'Bob', 'Cat', 'Dan']]){
  const row = { off: [], sb: [], sc: [], s1: [], s2: [], double: [], dbl1: [], sizeK: [], sizeH: [], gzK: [], gzH: [], saveH: [], loadH: [] };
  E.CFG.SUBS.on = false; { const st = E.newGame({ seed: 11, managers, gameId: 'pf' }); while (st.season <= SEASONS){ const t = now(); E.advanceWeek(st); row.off.push(now() - t); } }
  B.CFG.SUBS.on = true; { const st = B.newGame({ seed: 11, managers, gameId: 'pf' }); while (st.season <= SEASONS){ const t = now(); B.advanceWeek(st); row.sb.push(now() - t); } }
  E.CFG.SUBS.on = true; { const st = E.newGame({ seed: 11, managers, gameId: 'pf' });
    while (st.season <= SEASONS){ const dbl = !!E.euroSlot(st.week) && !!st.euro;
      if (st.week % 6===1){ const k = ser(st); row.sizeK.push(k.length); row.gzK.push(zlib.gzipSync(k).length); }
      let t = now(); E.subsWeekStart(st); const a = now() - t;
      if (st.week % 6===1){ let t2 = now(); const h = ser(st); row.saveH.push(now() - t2); row.sizeH.push(h.length); row.gzH.push(zlib.gzipSync(h).length); t2 = now(); E.restore(JSON.parse(h)); row.loadH.push(now() - t2); }
      t = now(); for (;;){ const p = E.subsWeekPending(st); for (const q of p) E.subsWeekDecide(st, q.mgr, [{ i: q.i, s: q.s, d: null }]); if (E.subsWeekContinue(st, false)) break; } const b = now() - t;
      row.s1.push(a); row.s2.push(b); row.sc.push(a + b); if (dbl){ row.double.push(a + b); row.dbl1.push(a); } } }
  const f = x => x.toFixed(0);
  console.log(`${managers.length} manager${managers.length>1? 's' : ''}: a week, median (mean) in ms: rules off ${f(med(row.off))} (${f(avg(row.off))}); rules on, S-b closing engine ${f(med(row.sb))} (${f(avg(row.sb))}); rules on, S-c ${f(med(row.sc))} (${f(avg(row.sc))}), of which step 1 ${f(med(row.s1))} and step 2 ${f(med(row.s2))}; weeks with a European round ${f(med(row.double))} (${row.double.length} weeks)`);
  console.log(`   saved game: ${f(avg(row.sizeK)/1024)} KB before kick-off (${f(avg(row.gzK)/1024)} KB packed), ${f(avg(row.sizeH)/1024)} KB at half-time (${f(avg(row.gzH)/1024)} KB packed); at half-time it takes ${f(med(row.saveH))} ms to write and ${f(med(row.loadH))} ms to read back`);
}
