'use strict';
// Stage S, checkpoint S-d: the match viewer for matches played with substitutions (MATCHDAY-STAGE-S-PLAN.md, sections 9 and 12;
// John, 8 December 2026, 20:37, section 3). The presentation reflects the engine's record and nothing else.
//   1. the first half shown at half-time is built from the first-half record alone: the same whatever is decided at half-time, and
//      the same first half the whole match shows afterwards
//   2. every substitution and injury is drawn at the minute the record gives it, and no more of them
//   3. nobody acts off the pitch: a man not on (a substitute before he comes on, a man taken off, a man sent off) never has the
//      ball and, once he has had time to walk off, is never inside the pitch
//   4. shirt numbers: one number a man, none shared within a side; the substitutes after the starters
//   5. a change of shape at half-time is drawn in the second half
//   6. extra time and shoot-outs: the takers are the men on the pitch at the end
//   7. with the rules off, every match is drawn exactly as at S-c (3c8668e), every quarter second (tools/scene-fingerprint.js)
//   8. in the browser (the preview): the first half before the team talk, a change at half-time, the second half with the change
//      announced, full time; changing the view changes nothing in the match; reloading at half-time plays nothing again
//   node test-subs-viewer.js        (part 8 needs playwright; the preview is built afresh first, as in test-subs-ui.js)
const path = require('path'), fs = require('fs'), { spawnSync } = require('child_process');
require('child_process').execSync('python3 build.py', { cwd: __dirname, env: Object.assign({}, process.env, { PREVIEW: 'subs' }), stdio: 'ignore' });
let fails = 0, checks = 0; const ok = (c, m) => { checks++; console.log((c? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const E = require('./engine.js'); E.CFG.SUBS.on = true; globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene']) require('./src/matchday/' + f + '.js');
const MD = globalThis.Matchday, EV = MD.EVENT, HALF = 2700;
const evKey = e => [e.type, Math.round(1000*e.matchSecond)/1000, e.playerId || '', e.teamId || '', e.minute || '', e.onId || ''].join('|');
// a human manager's half-time rule (the same as test-subs-save.js): a tired man off, and a change of shape when losing
function policy(v){
  const d = { changes: [] }, bench = v.mine.benchLeft.filter(b => b.pos!=='GK');
  const tired = v.mine.players.filter(x => x.slot!=='GK' && x.condition < 90).sort((a, b) => a.condition - b.condition || a.id - b.id);
  if (v.mine.changesLeft > 0 && tired.length && bench.length) d.changes.push({ on: bench[0].id, off: tired[0].id });
  if (v.score[0] <= v.score[1]) d.formation = '4-3-3';
  return d; }
function playWeek(st, decide){
  const ws = E.subsWeekStart(st), info = { season: ws.season, week: ws.week }, firsts = {};
  for (;;){
    // every match of the round at half-time: the first half as the viewer would build it now
    for (let i = 0; i < ws.matches.length; i++){ const v = E.subsWeekView(st, i, 0); if (!v) continue; const k = v.home + '-' + v.away; if (firsts[k]) continue;
      firsts[k] = MD.withTimeline(MD.captureFirstHalf(st, v, info)).events.map(evKey); }
    for (let p = E.subsWeekPending(st); p.length; p = E.subsWeekPending(st)){ const it = p[0], v = E.subsWeekView(st, it.i, it.s); const r = E.subsWeekDecide(st, it.mgr, [{ i: it.i, s: it.s, d: decide? policy(v) : null }]); if (!r.ok) throw new Error(r.why); }
    const res = E.subsWeekContinue(st, false); if (res) return { res, firsts, info }; } }

console.log('1. the first half, from the first-half record alone');
const A = E.newGame({ seed: 5, managers: ['John'], gameId: 'v' }); const B = E.restore(JSON.parse(JSON.stringify(A)));
const shown = [], whole = []; let same = 0, both = 0, matched = 0, n1 = 0;
const firstOf = p => p.events.filter(e => e.matchSecond < HALF && e.type!==EV.HALF_TIME).map(evKey).join();
for (let w = 0; w < 3; w++){
  const a = playWeek(A, true), b = playWeek(B, false);
  // the first week: the two games are the same until half-time, then one manager changes things and the other keeps his team
  if (w === 0) for (const m of a.res){ const mb = b.res.find(x => x.home.id===m.home.id && x.away.id===m.away.id); if (!m.S || !mb) continue; both++;
    if (firstOf(MD.withTimeline(MD.capture(A, m, a.info))) === firstOf(MD.withTimeline(MD.capture(B, mb, b.info)))) same++; }
  for (const m of b.res){ const k = m.home.id + '-' + m.away.id; if (!m.S || !b.firsts[k]) continue; n1++; if (firstOf(MD.withTimeline(MD.capture(B, m, b.info))) === b.firsts[k].filter(x => !x.startsWith(EV.HALF_TIME + '|')).join()) matched++; }
  for (const m of a.res){ if (!m.S) continue; const k = m.home.id + '-' + m.away.id; if (!a.firsts[k]) continue; n1++;
    const p = MD.withTimeline(MD.capture(A, m, a.info)); whole.push({ m, p });
    const first = p.events.filter(e => e.matchSecond < HALF && e.type!==EV.HALF_TIME).map(evKey), fh = a.firsts[k].filter(x => !x.startsWith(EV.HALF_TIME + '|'));
    if (first.join() === fh.join()) matched++; else if (shown.length < 2) shown.push([k, first.length, fh.length, first.find((x, i) => x !== fh[i]), fh.find((x, i) => x !== first[i])]); } }
ok(both > 30 && same === both, `the first half is the same whatever the managers decide at half-time (${same} of ${both} matches, one game kept, its copy changed)`);
ok(n1 > 60 && matched === n1, `the first half shown at half-time is the first half the whole match shows afterwards, event for event, in both games (${matched} of ${n1}, three weeks)` + (shown.length? ' ' + JSON.stringify(shown) : ''));
{ let bad = 0; for (const { m, p } of whole){ const [p1] = p.subs.halves, q = MD.withTimeline(p1); const goals = q.events.filter(e => e.type===EV.GOAL).length;
    if (p1.subs.range[1] !== HALF || q.events.some(e => e.matchSecond > HALF) || goals !== m.scorers.filter(k => k.min <= 45).length) bad++; }
  ok(!bad, 'the first half holds nothing after half-time: its goals are the first half\'s, in every match'); }

console.log('2. substitutions and injuries at the record\'s minute');
{ let subs = 0, inj = 0, badMin = [], badCount = 0;
  const secOf = mm => mm > 90? 5400 + (mm - 91)*60 : (mm - 1)*60;
  for (const { m, p } of whole){ const want = m.S.changes.reduce((s, l) => s + l.length, 0), got = p.events.filter(e => e.type===EV.SUBSTITUTION);
    if (want !== got.length || m.S.injuries.length !== p.events.filter(e => e.type===EV.INJURY).length) badCount++;
    for (const e of got){ subs++; const c = m.S.changes.flat().find(x => String(x.on)===String(e.onId) && String(x.off)===String(e.playerId)); if (!c){ badMin.push(['no such change', e.minute]); continue; }
      if (c.why==='half-time' || c.min===45){ if (e.matchSecond !== HALF) badMin.push(['half-time change not at the restart', e.matchSecond]); continue; }
      if (e.minute !== c.min || e.matchSecond < secOf(c.min) || e.matchSecond >= secOf(c.min) + 60) badMin.push([c.min, e.minute, e.matchSecond]); }
    for (const e of p.events.filter(x => x.type===EV.INJURY)){ inj++; const r = m.S.injuries.find(x => String(x.id)===String(e.playerId)); if (!r || r.min !== e.minute || e.matchSecond < secOf(r.min) || e.matchSecond >= secOf(r.min) + 60) badMin.push(['injury', r && r.min, e.minute, e.matchSecond]); } }
  ok(subs > 50 && inj > 5 && !badMin.length, `${subs} substitutions and ${inj} injuries, each at its minute in the record` + (badMin.length? ' ' + JSON.stringify(badMin.slice(0, 4)) : ''));
  ok(badCount === 0, 'as many of each as the record has, in every match'); }

console.log('3. nobody acts off the pitch');
const scenes = whole.slice(0, 16).map(x => Object.assign({ sc: MD.createScene(x.p) }, x));
{ let samples = 0, ball = [], inside = [], official = [];
  for (const { m, p, sc } of scenes){
    // when each man is on, by the drawn moments: a starter from kick-off; a substitute from his change (the restart for a change at
    // half-time); off at his change, his injury or his dismissal
    const onAt = {}, offAt = {}; for (const pl of p.players) onAt[pl.id] = p.subs.spans[pl.id][0] === 0? 0 : Infinity;
    for (const e of p.events){ if (e.type===EV.SUBSTITUTION){ onAt[e.onId] = e.matchSecond; offAt[e.playerId] = Math.min(offAt[e.playerId] || Infinity, e.matchSecond); }
      else if (e.type===EV.INJURY) offAt[e.playerId] = Math.min(offAt[e.playerId] || Infinity, e.matchSecond);
      else if (e.type===EV.SENT_OFF) offAt[e.playerId] = Math.min(offAt[e.playerId] || Infinity, e.matchSecond); }
    const isOn = (id, t) => t >= onAt[id] && !(t > (offAt[id] || Infinity));
    for (const e of p.events) if (e.provenance==='official' && e.playerId && ![EV.SUBSTITUTION, EV.INJURY, EV.SENT_OFF, EV.SHOOTOUT_KICK, EV.SHOOTOUT_SHOT, EV.SHOOTOUT_BALL].includes(e.type) && !isOn(e.playerId, e.matchSecond)) official.push([p.matchId, e.type, e.matchSecond, e.playerId]);
    for (let t = 1; t < sc.duration - 1; t += 2){ const s = sc.getSceneAt(t); samples++;
      for (const q of s.players){ if (isOn(q.id, t)) continue; const pitch = q.x > 0.02 && q.x < 0.98 && q.y > 0.02 && q.y < 0.98;
        if (q.hasBall && !(Math.abs(t - onAt[q.id]) < 2 || Math.abs(t - (offAt[q.id]||Infinity)) < 2)) ball.push([p.matchId, t, q.id]);
        if (t > (offAt[q.id] || Infinity) + 75 && pitch) inside.push(['still on', p.matchId, t, q.id]);
        if (t < onAt[q.id] - 1 && pitch && t > 5) inside.push(['on before his time', p.matchId, t, q.id, onAt[q.id]]); } } }
  ok(!official.length, 'every goal, card and set piece of the record is by a man on the pitch at that moment' + (official.length? ' ' + JSON.stringify(official.slice(0, 3)) : ''));
  ok(!ball.length, `a man not on the pitch never has the ball (${scenes.length} matches, ${samples} moments)` + (ball.length? ' ' + JSON.stringify(ball.slice(0, 3)) : ''));
  ok(!inside.length, 'a man taken off, injured or sent off leaves the pitch, and a substitute is not on it before his time' + (inside.length? ' ' + JSON.stringify(inside.slice(0, 3)) : '')); }

console.log('4. shirt numbers');
{ let bad = [];
  for (const { p } of whole){ for (const team of [p.teams.home.id, p.teams.away.id]){ const list = p.players.filter(x => x.teamId===team), nums = list.map(x => x.shirtNo);
    if (new Set(nums).size !== nums.length || nums.some(n => !(n >= 1 && n <= 99))) bad.push([p.matchId, nums]);
    const starters = list.filter(x => p.subs.spans[x.id][0] === 0), subsOn = list.filter(x => p.subs.spans[x.id][0] > 0);
    if (subsOn.length && Math.min(...subsOn.map(x => x.shirtNo)) <= Math.max(...starters.map(x => x.shirtNo))) bad.push([p.matchId, 'a substitute numbered among the starters']); } }
  ok(!bad.length, 'every man his own number, the substitutes after the starters, in every match' + (bad.length? ' ' + JSON.stringify(bad.slice(0, 2)) : '')); }

console.log('5. a change of shape at half-time');
{ let n = 0, good = 0;
  for (const { m, sc } of scenes){ for (const s of [0, 1]){ const h = m.S.halfTime[s]; if (!h || !h.formation) continue; n++; const id = 'club-' + (s? m.away.id : m.home.id);
    if (String(sc.getSceneAt(HALF + 60).formations[id]).startsWith(h.formation)) good++; } }
  ok(n > 3 && good === n, `the second half is drawn in the new shape (${good} of ${n})`); }

console.log('6. extra time and shoot-outs');
{ const C = E.newGame({ seed: 7, managers: ['A'], gameId: 'x' }); let et = 0, pens = 0, bad = [];
  for (let w = 0; w < 42 && et < 10; w++) for (const m of E.advanceWeek(C)){ if (!m.S || !m.extra) continue; et++;
    const p = MD.withTimeline(MD.capture(C, m, C.lastWeekInfo)); const onEnd = new Set(m.S.end.flat().map(x => String(x.p.id)));
    const end = Math.max(...p.events.map(e => e.matchSecond)); if (end < 7200) bad.push([p.matchId, 'ends at ' + end]);
    const kicks = p.events.filter(e => e.type===EV.SHOOTOUT_KICK); if (kicks.length) pens++;
    for (const k of kicks) if (!onEnd.has(String(k.playerId))) bad.push([p.matchId, 'taker not on the pitch', k.playerId]); }
  ok(et >= 6 && pens >= 3 && !bad.length, `${et} matches to extra time, ${pens} to penalties: drawn to the end, every kick taken by a man on the pitch at the end` + (bad.length? ' ' + JSON.stringify(bad.slice(0, 3)) : '')); }

console.log('7. with the rules off: drawn exactly as at S-c');
// (Stage D, D-a, a justified change, MATCHDAY-STAGE-D-A.md: with Stage D's development switch off, MD.STYLE.d. Stage D adds the record's
// offsides and goals disallowed to the picture; test-incidents.js holds what it draws)
{ const r = spawnSync(process.execPath, [path.join(__dirname, 'tools/scene-fingerprint.js'), __dirname, '--no-d', '--compare', path.join(__dirname, 'tools/reference/scene-subs-off-3p.json')], { encoding: 'utf8', timeout: 600000 });
  const line = (r.stdout || '').split('\n')[0]; ok(/^the same: 16 scenes/.test(line), line || (r.stderr || '').slice(-300)); }

console.log('8. in the browser');
(async () => {
  let chromium; try { ({ chromium } = require('playwright')); } catch(e){ ok(false, 'playwright is needed for part 8'); return done(); }
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(u => !/^(file:|http:\/\/127\.0\.0\.1[:/])/.test(u.toString()), r => r.abort());   // (Stage Q, Q-b5c: any request to another host is refused, as in every other browser check. The preview build sends nothing, so nothing was being sent; no check is changed by this line.)
  const sleep = ms => page.waitForTimeout(ms), scr = () => page.evaluate(() => window.__sm91.S.screen), text = s => page.evaluate(q => (document.querySelector(q)||{}).textContent || '', s);
  const file = 'file://' + path.resolve(__dirname, 'soccer-manager-91-subs-preview.html');
  await page.goto(file); await sleep(800);
  await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); await ins[0].fill('John'); await page.click('[data-a="start"]'); await sleep(600);
  await page.evaluate(() => { const A = window.__sm91; const g = A.E.newGame({ seed: 19911129, userClub: 20 }); g.managers[0].managerName = 'John'; A.S.state = g; A.S.hasSave = true; for (let w = 0; w < 9; w++) A.E.advanceWeek(g); A.go('home'); });
  await sleep(300); await page.click('[data-a="play"]'); await sleep(500);
  // Stage Q, Q-b5c (UI10; John, 17 December 2026), his decision 2, Option A): the three first-half choices are on the Pre-match screen, where
  // nothing has yet been played. Watch the first half there plays the first halves and opens the first half, as the same button of
  // the first-half screen did after Play. That the week stops at half-time is checked below, once the first halves have been played.
  ok(await scr() === 'prematch' && await page.evaluate(() => !window.__sm91.S.state.weekStep) && !!(await page.$('[data-a="pm-htwatch"]')) && !!(await page.$('[data-a="pm-htskip"]')) && !!(await page.$('[data-a="pm-htkeep"]')), 'Play the match opens the Pre-match screen with the three first-half choices, and nothing is played');
  const ev = () => page.evaluate(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v? v.pres.events.map(e => e.type + '|' + e.matchSecond + '|' + (e.playerId||'')).join(';') : null; });
  // Stage Q, Q-d3 (Q62; John, 24 December 2026: "I'm happy to accept a slightly longer initial wait when the artwork has not yet loaded").
  // This page is opened and its match watched within seconds, so the match now waits for the players' artwork first, for up to six seconds. The
  // clock is waited for instead of a fixed three seconds, with a limit of its own; what is then checked is as it was.
  await page.click('[data-a="pm-htwatch"]'); await page.waitForFunction(() => { const v = window.__sm91.S.md && window.__sm91.S.md.viewer; return v && v.playback && v.playback.state().playing; }, null, { timeout: 15000 }).catch(() => {}); await sleep(3000);
  ok(await page.evaluate(() => { const ws = window.__sm91.S.state.weekStep; return !!ws && ws.step === 'half'; }), 'the week stops at half-time on the first half');
  const clock = await text('#md-clock'); const e1 = await ev();
  ok(/First half/.test(clock) && !!e1 && !/SECOND_HALF|FULL_TIME/.test(e1), `the first half plays (${clock.trim()}), with nothing of the second half in it`);
  await page.click('[data-a="md-view"]'); await sleep(600); ok(await ev() === e1, 'changing the view changes nothing in the match');
  await page.click('[data-a="md-skip"]'); await sleep(1500);
  ok(/Half-time team talk/.test(await text('#act')), 'at its end, the way on is the half-time team talk');
  await page.click('[data-a="md-fulltime"]'); await sleep(500); ok(await scr() === 'halftime', 'which it opens');
  // closing and reopening here: the same first half, nothing played again
  const before = await page.evaluate(() => JSON.stringify(window.__sm91.S.state.weekStep.matches));
  await page.evaluate(() => window.__sm91.save()); await sleep(300); await page.goto(file); await sleep(800);
  await page.click('[data-a="continue"]'); await sleep(600);
  const after = await page.evaluate(() => JSON.stringify(window.__sm91.S.state.weekStep.matches));
  ok(before === after && ['htfirst', 'halftime'].includes(await scr()), 'reopened at half-time: the first halves exactly as they were, nothing played again');
  if (await scr() === 'htfirst'){ await page.click('[data-a="sb-htwatch"]'); await sleep(1500); ok(await ev() === e1, 'and the first half watched again is the same, event for event'); await page.click('[data-a="md-skip"]'); await sleep(1200); await page.click('[data-a="md-fulltime"]'); await sleep(500); }
  // a change at half-time
  await page.click('[data-a="sb-htopen"]'); const offs = await page.$$('[data-a="sb-htoff"]'); await offs[offs.length - 2].click(); await sleep(150); const ons = await page.$$('[data-a="sb-hton"]'); await ons[0].click(); await sleep(150);
  const chg = await page.evaluate(() => { const h = window.__sm91.S.ht; return h.draft.changes[0]; });
  await page.click('[data-a="sb-htseal"]'); await sleep(1500);
  ok(await scr() === 'matchpick' && !!(await page.$('[data-a="md-watch2"]')), 'after the team talk, matchday offers the second half');
  await page.click('[data-a="md-watch2"]'); await sleep(4000);
  const c2 = await text('#md-clock'), log2 = await text('#md-log');
  const names = await page.evaluate(c => { const P = window.__sm91.S.state.players; return [P[c.on].name, P[c.off].name]; }, chg);
  ok(/Second half/.test(c2), `the second half plays (${c2.trim()})`);
  ok(log2.includes(names[0] + ' on for ' + names[1]), `the change made at half-time is there when the teams come out: "${names[0]} on for ${names[1]}"` + (log2.includes(names[0] + ' on for ' + names[1])? '' : ' | log: ' + log2.slice(0, 300)));
  const onPitch = await page.evaluate(c => { const v = window.__sm91.S.md.viewer, sc = v.scene || (v.playback && v.playback.scene); if (!sc) return null; const s = sc.getSceneAt(2760); const q = id => s.players.find(x => String(x.id)===String(id)); const a = q(c.on), b = q(c.off); return [a && a.y, b && b.y]; }, chg);
  ok(!onPitch || (onPitch[0] !== null && onPitch[0] < 1 && (onPitch[1] === null || onPitch[1] > 1 || onPitch[1] === undefined)), 'the substitute is on the pitch and the man he replaced is not' + (onPitch? ' (' + onPitch.map(v => v === null || v === undefined? '-' : v.toFixed(2)).join(', ') + ')' : ' (no scene to read)'));
  await page.click('[data-a="md-skip"]'); await sleep(2000); const log3 = await text('#md-log');
  ok(/Full time/.test(log3), 'and on to full time');
  ok(!errs.length, 'no errors on the page' + (errs.length? ': ' + errs[0] : ''));
  await browser.close(); done(); })().catch(e => { ok(false, 'the browser part stopped: ' + e.message); done(); });
function done(){ console.log(`\n${checks - fails}/${checks} checks passed`); process.exit(fails? 1 : 0); }
