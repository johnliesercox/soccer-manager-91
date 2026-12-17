'use strict';
// Matchday Milestone D: the viewer inside the real UI (jsdom), single and hot-seat.
const { boot } = require('./harness.js');
let fails = 0; const ok = (c, msg) => { if (!c){ fails++; console.log('FAIL', msg); } };
(async()=>{
  // ---- single manager: watch, controls, skip, result, then instant ----
  {
    const H = boot({ realCanvas:false }); await H.start(['John']);
    const app = H.app(); const S = app.S, E = app.E; const st = S.state;
    const u = st.clubs[st.userClub]; const bal0 = u.balance, wk0 = st.week;
    await H.preseason();
    // Stage Q, Q-b5c (UI10; John, 17 December 2026): Play the match now opens the Pre-match screen, and nothing is played until the choice
    // made there. The Matchday screen that used to ask (matchpick) now comes only for a second match in the week and in a hot-seat
    // game (the hot-seat part below still meets it). What this part checked of that screen it checks of the Pre-match screen: it
    // comes after Play, and it shows no score. It could not check before that nothing had been played, since the week already was:
    // it does now. The record of the result is taken the moment the match opens, which is the first moment a result exists, and is
    // compared after the watching exactly as before. (A formation, "4-4-2", is on the Pre-match screen and is not a score.)
    await H.click('[data-a="play"]', 150);
    ok(S.screen==='prematch', 'the Pre-match screen after play, got '+S.screen);
    ok(st.week===wk0 && u.balance===bal0 && !S.md && !S.results, 'nothing has been played on the Pre-match screen');
    ok(!/\d+\s*-\s*\d+/.test(H.text().replace(/week \d+/i,'').replace(/\d-\d-\d/g,'')), 'no score on the Pre-match screen: '+H.text().slice(0,120));
    await H.click('[data-a="pm-watch"]', 120); await H.waitFor(() => S.md && S.md.viewer && S.md.viewer.playback, 'the match to open');   // (this tap now plays the week first, so the match opens a moment later than it did: waited for, not given a fixed time)
    const m = S.md.queue[0].m;
    const snapshot = JSON.stringify({ gH:m.gH, gA:m.gA, sc:m.scorers.map(s=>s.p.id+':'+s.min), inj:m.injuries.map(p=>p.id), bal:u.balance, week:st.week, goals: E.squadOf(st,u).map(p=>p.goals) });
    ok(S.screen==='matchview', 'matchview open');
    ok(H.has('canvas.md-canvas'), 'renderer mounted a canvas');
    const v = S.md.viewer; ok(v && v.playback && v.playback.state().playing, 'playback running');
    ok(H.d.querySelector('#md-score').textContent.trim()==='0 - 0', 'score hidden at kick-off');
    await H.click('[data-a="md-play"]', 40); ok(!v.playback.state().playing, 'pause works');
    await H.click('[data-a="md-play"]', 40); ok(v.playback.state().playing, 'resume works');
    await H.click('[data-a="md-speed"][data-s="4"]', 40); ok(v.playback.state().speed===4, 'speed 4x');
    ok(S.md.viewer.renderer.id==='isometric', 'the Isometric view is the default ('+S.md.viewer.renderer.id+')');
    ok(H.d.querySelector('#md-camera').textContent.includes('close') && S.md.viewer.renderer.getCamera()==='close', 'the close camera is the default');
    await H.click('[data-a="md-camera"]', 40); ok(S.md.viewer.renderer.getCamera()==='whole' && H.d.querySelector('#md-camera').textContent.includes('whole'), 'isometric camera steps to whole pitch');
    await H.click('[data-a="md-camera"]', 40); ok(S.md.viewer.renderer.getCamera()==='follow', 'isometric camera steps to follow');
    await H.click('[data-a="md-camera"]', 40); ok(S.md.viewer.renderer.getCamera()==='close', 'isometric camera cycles back to close');
    const MDw = H.w.Matchday; const ships = st => !!(MDw.isoAssetData && Object.keys(MDw.isoAssetData).some(k => k.indexOf(st+'/')===0));
    // a review build that inlines F (the crowd comparison of Stage B) offers it one tap after the plain Iso view
    if (MDw.isoDefaultStyle && MDw.isoDefaultStyle!=='F' && ships('F')){ await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='isometric-f', 'renderer swapped on to the comparison view '+S.md.viewer.renderer.id); }
    await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='pixelart', 'renderer swapped to '+S.md.viewer.renderer.id);
    ok(H.d.querySelector('#md-view').textContent.includes('Pixels') && H.d.querySelector('#md-camera').style.display!=='none', 'pixel view labelled, with a camera button');
    ok(H.d.querySelector('#md-camera').textContent.includes('follow'), 'pixel camera button shows follow mode');
    await H.click('[data-a="md-camera"]', 40); ok(S.md.viewer.renderer.getCamera()==='whole' && H.d.querySelector('#md-camera').textContent.includes('whole'), 'pixel camera toggles to whole pitch');
    await H.click('[data-a="md-camera"]', 40); ok(S.md.viewer.renderer.getCamera()==='follow', 'pixel camera toggles back');
    const shipsA = ships('A');
    if (shipsA){ await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='isometric-a', 'renderer swapped on to '+S.md.viewer.renderer.id); }
    // a review build (ISO_DEFAULT names the style the plain Iso view draws) also offers the other inlined R&D styles as
    // comparison views, in the order C, D, E (F came straight after Iso); the production build (style B only) has none of them
    const review = MDw.isoDefaultStyle? ['C', 'D', 'E'].filter(st => st!==MDw.isoDefaultStyle && ships(st)) : [];
    for (const st of review){ await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='isometric-'+st.toLowerCase(), 'renderer swapped on to the review view '+S.md.viewer.renderer.id); }
    await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='canvas2d', 'renderer swapped on to '+S.md.viewer.renderer.id+(shipsA? '' : ' (Iso A left out: the build ships style B only; the generated-figure isometric is a ?dev view)'));
    ok(H.d.querySelector('#md-camera').style.display==='none', 'camera button hidden for a renderer without a camera');
    await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='wireframe', 'renderer swapped on to '+S.md.viewer.renderer.id);
    await H.click('[data-a="md-view"]', 60); ok(S.md.viewer.renderer.id==='isometric', 'renderer cycles back to Isometric');
    await H.click('[data-a="md-sound"]', 40); ok(H.d.querySelector('#md-sound').textContent.includes('on'), 'sound toggled on');
    await H.click('[data-a="md-sound"]', 40); ok(H.d.querySelector('#md-sound').textContent.includes('off'), 'sound toggled off');
    await H.sleep(300);
    await H.click('[data-a="md-skip"]', 120);
    ok(H.has('[data-a="md-fulltime"]'), 'full time button after skip');
    ok(H.d.querySelector('#md-score').textContent.trim()===`${m.gH} - ${m.gA}`, 'board shows the official score after skip: '+H.d.querySelector('#md-score').textContent);
    const logGoals = H.d.querySelectorAll('#md-log div').length;
    ok(logGoals>=m.scorers.length, 'event log has the goals');
    await H.click('[data-a="md-fulltime"]', 60);
    ok(S.screen==='matchresult', 'result card');
    ok(H.text().includes(`${m.gH} - ${m.gA}`), 'result card shows the score');
    ok(!S.md.viewer, 'viewer disposed');
    ok(!H.has('canvas'), 'canvas removed');
    const after = JSON.stringify({ gH:m.gH, gA:m.gA, sc:m.scorers.map(s=>s.p.id+':'+s.min), inj:m.injuries.map(p=>p.id), bal:u.balance, week:st.week, goals: E.squadOf(st,u).map(p=>p.goals) });
    ok(snapshot===after, 'watching changed nothing in the game state');
    await H.click('[data-a="md-continue"]', 60);
    ok(S.screen==='weekdone', 'weekdone after the queue, got '+S.screen);
    ok(st.week===wk0+1, 'one week advanced');
    await H.click('[data-a="continue-week"]', 60);
    // next week instant
    await H.click('[data-a="play"]', 150); ok(S.screen==='prematch', 'the Pre-match screen again');   // (Q-b5c: as above)
    await H.click('[data-a="pm-instant"]', 150); ok(S.screen==='matchresult', 'instant result');
    await H.click('[data-a="md-continue"]', 60); ok(S.screen==='weekdone', 'weekdone after instant');
    // a saved game resumes normally
    const saved = H.w.localStorage.getItem('sm91-save'); ok(saved && saved.length>1000, 'save present');
    console.log('single-manager flow ok; errors:', H.errors.length? H.errors : 'none');
    ok(H.errors.length===0, 'no console errors');
  }
  // ---- hot-seat: each manager gets their own matchday, no leakage ----
  {
    const H = boot(); await H.start(['Ann','Bob','Cat']);
    const app = H.app(); const S = app.S, E = app.E; const st = S.state;
    // each manager readies up
    for (let i=0;i<3;i++){ if (H.has('[data-a="taketurn"]')) await H.click('[data-a="taketurn"]'); await H.preseason(); await H.ready(150); }   // (Q-b5c: in a hot-seat game Play the match, then Ready for kick-off on the Pre-match screen; before, Ready on Home. H.ready presses them.)
    ok(S.screen==='pass' && H.text().includes('Matchday'), 'matchday pass screen first: '+S.screen+' '+H.text().slice(0,80));
    const order = [];
    for (let i=0;i<3;i++){
      const name = st.managers[st.cur].managerName; order.push(name);
      ok(H.text().includes(name), 'pass screen names '+name);
      await H.click('[data-a="taketurn"]', 60);
      ok(S.screen==='matchpick', 'pick for '+name);
      const txt = H.text();
      const mine = S.md.queue[0].m; const inTie = [mine.home.name, mine.away.name];   // a human v human fixture legitimately names both
      const others = st.managers.filter(m=>m.managerName!==name).map(m=>st.clubs[m.userClub].name).filter(n=>!inTie.includes(n));
      ok(!others.some(n=>txt.includes(n)), 'no other manager\'s club on the pick screen');
      if (i===1){ await H.click('[data-a="md-watch"]', 100); ok(S.screen==='matchview', 'Bob watches'); await H.click('[data-a="md-skip"]', 100); await H.click('[data-a="md-fulltime"]', 60); }
      else await H.click('[data-a="md-instant"]', 60);
      ok(S.screen==='matchresult', 'result for '+name);
      ok(!H.text().includes('Matchday'), 'result card not leaking the pass text');
      await H.click('[data-a="md-continue"]', 60);
    }
    ok(S.screen==='weekmulti', 'shared results board after the round, got '+S.screen);
    ok(order.join()==='Ann,Bob,Cat', 'managers took the matchday in order: '+order.join());
    await H.click('[data-a="nextround"]', 60);
    ok(S.screen==='pass' && !H.text().includes('Matchday'), 'normal pass screen for the next week');
    console.log('hot-seat flow ok; errors:', H.errors.length? H.errors : 'none');
    ok(H.errors.length===0, 'no console errors (multi)');
  }
  // ---- reduced motion still works ----
  {
    const H = boot({ reduced:true }); await H.start(['Ray']); const S = H.app().S;
    await H.preseason(); await H.click('[data-a="play"]', 150); ok(S.screen==='prematch' && H.text().includes('reduced motion'), 'the Pre-match screen mentions reduced motion');   // (Q-b5c: the line is carried from the Matchday screen to where Watch the match now is)
    await H.click('[data-a="pm-watch"]', 150); await H.waitFor(() => S.md && S.md.viewer && S.md.viewer.playback, 'the match to open'); ok(S.screen==='matchview' && S.md.viewer.reduced, 'viewer in reduced mode');
    await H.sleep(400); await H.click('[data-a="md-skip"]', 100); await H.click('[data-a="md-fulltime"]', 60); await H.click('[data-a="md-continue"]', 60);
    ok(S.screen==='weekdone', 'reduced-motion flow completes');
    ok(H.errors.length===0, 'no console errors (reduced)');
  }
  console.log(fails? `\n${fails} FAILURES` : '\nALL MATCHDAY UI TESTS PASSED');
  process.exit(fails? 1 : 0);
})().catch(e=>{ console.error('TEST FAIL', e.message, e.stack.split('\n').slice(0,3).join('\n')); process.exit(1); });
