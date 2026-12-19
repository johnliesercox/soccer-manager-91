// ============================================================================
//  Matchday: UI integration
//  Wires the viewer into the existing screens. The game shell calls
//  Matchday.ui.install(ctx) once with the handful of helpers it already has
//  (state, screens table, go/render, formatting), then hands every finished
//  week to Matchday.ui.startWeek(). Everything here is presentation flow:
//  it reads results the engine has already applied and saved, and never
//  calls playMatch, advanceWeek or touches the save.
//
//  Flow per week (after advanceWeek + save):
//    single manager:  matchpick -> (matchview ->) matchresult, per match, then weekdone
//    hot-seat:        for each manager with a game: pass -> matchpick -> ... ; then weekmulti
// ============================================================================
(function(root){
  const MD = root.Matchday; const EV = MD.EVENT;
  const VIEW_KEY = 'sm91-matchday-view';
  let C = null;   // context from the shell

  // the Isometric view (Phase 3 art direction) is the default; the others stay a tap away on the View button. Views that
  // need art the build does not ship (Iso A when only style B is inlined) are left out of the cycle.
  const DEFAULT_VIEW = 'isometric';
  const VIEW_ORDER = ['isometric', 'isometric-f', 'pixelart', 'isometric-a', 'isometric-c', 'isometric-d', 'isometric-e', 'isometric-proc', 'canvas2d', 'wireframe'];   // F right after Iso: a review build that inlines F compares it with the default one tap apart
  // views in the cycle: style A only when its assets are in the build, the generated-figure isometric (a Milestone 2 debug view) only with ?dev
  const dev = () => { try { return /[?&]dev\b/.test(root.location.search||''); } catch(e){ return false; } };
  const inBuild = st => !MD.isoAssetData || Object.keys(MD.isoAssetData).some(k => k.indexOf(st+'/')===0);
  const RND = { 'isometric-c': 'C', 'isometric-d': 'D', 'isometric-e': 'E', 'isometric-f': 'F' };      // the visual R&D styles: ?dev and in the build
  // the R&D views show under ?dev, or in a review build (one that names a default style) so the comparison is a button away
  const shipped = id => id==='isometric-proc'? dev() : RND[id]? ((dev() || !!MD.isoDefaultStyle) && !!MD.isoAssetData && inBuild(RND[id]) && RND[id]!==MD.isoDefaultStyle) : id!=='isometric-a' || inBuild('A');
  // ?view=<renderer id> on the address picks the view once on arrival (a review aid); the camera button cycles from there as usual
  const urlView = () => { try { const v = new URLSearchParams(root.location.search||'').get('view'); return (v && MD.renderers[v] && shipped(v))? v : null; } catch(e){ return null; } };
  const getView = () => { try { const u = urlView(); if (u && !getView._applied){ getView._applied = true; setView(u); } const v = root.localStorage.getItem(VIEW_KEY); return (v && MD.renderers[v] && shipped(v))? v : DEFAULT_VIEW; } catch(e){ return DEFAULT_VIEW; } };
  const setView = v => { try { root.localStorage.setItem(VIEW_KEY, v); } catch(e){} };
  // Names: the name of the man on the ball shown over him as the match is watched. On unless the player has turned it
  // off; kept with the browser like the view and the sound (it is a way of watching, not part of a saved game).
  const NAMES_KEY = 'sm91.matchday.names';
  // ?pictures=m3 on the address (a test aid, not shown anywhere in the game) draws a match as the Milestone 3 checkpoint
  // drew it: the three script cures off, the legs at their old single stride, no names, the generated crowd not cut off at
  // the end of a stand. The regression tools use it to show
  // that everything else in the pictures is exactly what it was.
  const asM3 = (() => { try { return new URLSearchParams(root.location.search||'').get('pictures')==='m3'; } catch(e){ return false; } })();
  if (asM3){ if (MD.STYLE) MD.STYLE.cures = false; if (MD.iso && MD.iso.actors && MD.iso.actors.GAIT) MD.iso.actors.GAIT.fixed = true; if (MD.iso && MD.iso.stadium && MD.iso.stadium.cropEnds) MD.iso.stadium.cropEnds(false); }
  const namesOn = () => { if (asM3) return false; try { return root.localStorage.getItem(NAMES_KEY)!=='off'; } catch(e){ return true; } };
  const setNames = on => { try { root.localStorage.setItem(NAMES_KEY, on? 'on' : 'off'); } catch(e){} };
  MD.names = { get on(){ return namesOn(); }, set: setNames };
  // Stage D, D-c (John, 10 December 2026): goal replays, on unless turned off, remembered with the browser like Names (never in a saved game).
  // The switch is on the match screen beside Names on a wider screen, under the Watch button before a match, and on every replay itself.
  const REPLAYS_KEY = 'sm91.matchday.replays';
  const replaysOn = () => { if (asM3) return false; try { return root.localStorage.getItem(REPLAYS_KEY)!=='off'; } catch(e){ return true; } };
  const setReplays = on => { try { root.localStorage.setItem(REPLAYS_KEY, on? 'on' : 'off'); } catch(e){} };
  MD.replays = { get on(){ return replaysOn(); }, set: setReplays };
  const replaysLabel = () => 'Replays: ' + (replaysOn()? 'on' : 'off');
  // the Camera and View buttons share a row of three: on a phone their labels are cut short so that none is clipped
  // ("Camera: follow" does not fit a third of a 390 px screen), and the full wording stays as the accessible label
  const narrow = () => (root.innerWidth||1000) < 480;
  const labelCamera = (b, mode) => { b.textContent = (narrow()? 'Cam: ' : 'Camera: ')+mode; b.setAttribute('aria-label', 'Camera: '+mode); };
  const labelView = (b, def) => { b.textContent = 'View: '+(narrow() && def.short? def.short : def.name); b.setAttribute('aria-label', 'View: '+def.name); };
  const reducedMotion = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function compLabel(m, week){
    const E = C.E;
    if (m.euro) return `${C.euroComp(m.euro.comp).name} ${E.euroRoundName(m.euro.comp, m.euro.round)}${m.euro.leg? ', '+(m.euro.leg===1?'first':'second')+' leg' : m.euro.final? ' final' : ''}`;
    if (m.cup!==undefined) return `${E.CFG.CUPS[m.cupKey].name} ${E.CUP_ROUND_NAMES[m.cup]}`;
    return `League, week ${week}`;
  }
  function matchesFor(results, clubId){
    const a = results.find(m=>!m.euro && (m.home.id===clubId||m.away.id===clubId)) || null;
    const b = results.find(m=>m.euro && (m.home.id===clubId||m.away.id===clubId)) || null;
    return [a,b].filter(Boolean);
  }

  // ---------- week flow ----------
  function startWeek(opts){
    const S = C.S, st = S.state, E = C.E;
    const results = S.results.results;
    let round;
    if (C.multi()) round = E.activeManagers(st).map(m=>st.managers.indexOf(m)).filter(i=>matchesFor(results, st.managers[i].userClub).length);
    else round = [st.cur];
    S.md = { round, ri: -1, queue: [], passing: false, viewer: null, current: null, first: (!C.multi() && opts && (opts.first==='watch' || opts.first==='instant' || opts.first==='text'))? opts.first : null };
    nextManager();
  }
  function nextManager(){
    const S = C.S, st = S.state, E = C.E;
    const md = S.md; md.ri++;
    if (md.ri >= md.round.length){
      if (C.multi()){ C.go('weekmulti'); return; }
      const u = C.user(); const ms = matchesFor(S.results.results, u.id);
      S.results.userMatch = ms.find(m=>!m.euro) || null; S.results.euroMatch = ms.find(m=>m.euro) || null;
      C.go('weekdone'); return;
    }
    const idx = md.round[md.ri];
    if (C.multi()){ E.saveCurrent(st); E.setCurrent(st, idx); md.passing = true; C.go('pass'); }
    else startManager();
  }
  function afterPass(){ C.S.md.passing = false; startManager(); }
  function startManager(){
    const S = C.S; const u = C.user();
    S.md.queue = matchesFor(S.results.results, u.id).map(m=>({ m }));
    nextMatch();
  }
  // Stage Q, Q-b5c (UI10; John, 17 December 2026): in a one-manager game the way of following the week's first match was chosen on the
  // Pre-match screen, before the week was played. It is carried here (startWeek's opts.first) and used once, so that the choice is not
  // asked a second time: Watch opens the match and Instant shows the result, exactly as the two buttons of this screen do. A second
  // match in the week (a European tie) and every match of a hot-seat game are offered on the Matchday screen as before.
  function nextMatch(){ const S = C.S; if (!S.md.queue.length){ nextManager(); return; }
    const how = S.md.first; S.md.first = null;
    if (how==='watch'){ act('md-watch', {}); return; }
    if (how==='instant'){ act('md-instant', {}); return; }
    if (how==='text'){ act('md-text', {}); return; }   // (Stage Q, Q-b5d)
    C.go('matchpick'); }

  // ---------- the text match (Stage Q, Q-b5d, UI14; John, 17 December 2026, 18:51) ----------
  // It reads the match's presentation (capture and timeline, about 50 ms, no scene and no pictures) and tells it as text in real
  // time (MD.text). Nothing about the match is decided here: the week was played before this opens. opts.pres: a half already built
  // (the rules-on first half); opts.second: the second half on its own, from just before its restart.
  function openText(m, opts){
    const S = C.S; opts = opts || {}; let pres;
    try { pres = opts.pres || MD.withTimeline(MD.capture(S.state, m, S.state.lastWeekInfo)); } catch(err){ console.error('text match capture failed', err); return null; }
    const t = { pres, m, label: opts.label || (m? compLabel(m, S.results && S.results.week) : ''), half: !!(pres.subs && pres.subs.range && pres.subs.range[1]), second: !!opts.second, done: false };
    S.md.text = t; C.go('matchtext'); startText(t, opts); return t;
  }
  const mtEsc = s => C.esc(String(s===undefined || s===null? '' : s));
  function startText(t, opts){
    const S = C.S, pres = t.pres, us = C.user(), usH = pres.teams.home.clubId===us.id, P = MD.PERIODS;
    const feed = C.$('#mt-feed');
    const lineHtml = (l, mark) => { const mine = l.side? (l.side==='H')===usH : false, mn = l.min? `${l.min}'` : '';
      if (l.kind==='whistle' || l.kind==='kickoff') return `<div class="mt-l ws" data-k="${l.kind}">${mtEsc(l.text)}</div>`;
      let tx = mtEsc(l.text);
      if (l.kind==='goal') tx = `<b>GOAL!</b> ${tx}<span class="sc">${l.score[0]}-${l.score[1]}</span>`;
      else if (l.kind==='red') tx = `<span class="cd r" aria-label="Red card"></span>${tx}`;
      else if (l.kind==='booking') tx = `<span class="cd y" aria-label="Yellow card"></span>${tx}`;
      else if (l.kind==='nogoal') tx = `<span class="tag">NO GOAL</span> ${tx}`;
      const cls = ['mt-l', l.kind==='goal'? 'goal' + (mine? ' us' : '') : '', l.kind==='offside' || (l.kind==='chance' && !l.big)? 'dim' : '', l.so? 'so' : ''].filter(Boolean).join(' ');
      return `<div class="${cls}" data-k="${l.kind}"><span class="mn">${mn}</span><span class="tx">${tx}</span></div>`; };
    // the board: only what has been told so far (the score from the goals told; the shoot-out's tally from the kicks told)
    const told = { h: 0, a: 0, so: [], goals: [] };
    const board = s => {
      const sc = C.$('#mt-score'); if (sc) sc.textContent = `${told.h} - ${told.a}`;
      const sec = s.ended? s.end : s.matchSecond, et = sec > P.regulation.end || (s.ended && s.end > P.regulation.end);
      const minute = s.ended? Math.round(s.end/60) : Math.min(et? 120 : 90, Math.floor(sec/60) + (sec > 0? 1 : 0));
      const phase = s.ended? (t.half? 'Half-time' : 'Full time') : told.so.length || s.so? 'Penalties' : et? 'Extra time' : sec >= P.regulation.half? 'Second half' : 'First half';
      const ck = C.$('#mt-clock'); if (ck) ck.innerHTML = `<b>${minute}'</b>${phase}`;
      const hd = C.$('#mt-held'); if (hd) hd.textContent = s.held? 'Paused for the moment' : '';
      const bar = C.$('#mt-bar-i'); if (bar) bar.style.width = Math.min(100, sec/s.end*100).toFixed(2) + '%';
    };
    const soRow = () => { const el = C.$('#mt-so'); if (!el || !told.so.length) return; el.hidden = false; const mark = l => l.scored? '<span class="k g" aria-label="scored">●</span>' : '<span class="k x" aria-label="missed">✕</span>';
      const row = side => { const mine = told.so.filter(l => l.side===side), first = mine.slice(0, 5).map(mark); for (let i = first.length; i < 5; i++) first.push('<span class="k o" aria-label="to come">○</span>'); const sd = mine.slice(5); return first.join('') + (sd.length? '<span class="k sd"> | </span>' + sd.slice(-2).map(mark).join('') : ''); };
      const sc = told.so[told.so.length - 1].soScore || [0, 0]; el.innerHTML = `<span class="r">${row('H')}</span><span class="m">Penalties ${sc[0]} - ${sc[1]}</span><span class="r a">${row('A')}</span>`; };
    t.playback = MD.text.createTextPlayback(pres, {
      from: opts.second? MD.text.secondHalfFrom(pres) : 0,
      onLine: (l, i, mark) => {
        if (l.kind==='goal'){ if (l.side==='H') told.h++; else told.a++; const end = MD.text.endOf(pres), bar = C.$('#mt-bar'); if (bar) bar.insertAdjacentHTML('beforeend', `<u class="${(l.side==='H')===usH? 'us' : ''}" style="left:calc(${(Math.min(l.t, end)/end*100).toFixed(2)}% - 2px)"></u>`); }
        if (l.kind==='sokick'){ told.so.push(l); soRow(); }
        if (!feed) return;
        const prev = feed.querySelector('.mt-l.now'); if (prev) prev.classList.remove('now');
        feed.insertAdjacentHTML('afterbegin', lineHtml(l, mark));
        if (!mark.earlier && !mark.skipped){ const el = feed.firstElementChild; if (el) el.classList.add('now'); }
        const live = C.$('#mt-live'); if (live && !mark.earlier && !mark.skipped) live.textContent = (l.min? l.min + ' minutes. ' : '') + (l.kind==='goal'? 'Goal! ' : '') + l.text;   // (a screen reader hears each new line once; the feed itself is not read out again)
      },
      onClock: s => board(s),
      onState: s => { const b = C.$('#mt-play'); if (b){ b.textContent = s.playing || s.ended? 'Pause' : 'Resume'; b.setAttribute('aria-pressed', String(!s.playing && !s.ended)); } const sp = C.$('#mt-speed'); if (sp){ sp.textContent = s.speed===2? '1x' : '2x'; sp.setAttribute('aria-label', s.speed===2? 'Normal speed' : 'Double speed'); } },
      onEnd: s => { t.done = true; board(s); const act = C.$('#act'); if (act) act.innerHTML = `<button class="b" data-a="md-fulltime" id="mt-end">${t.half? 'Half-time team talk' : 'Full time'}</button>`; },
    });
    board(t.playback.state());
    // a club's name is never broken inside a word (Wolverhampton, Scarborough, Panathinaikos): a name with a word too long for its half of
    // the board is drawn smaller until it fits, and again if the phone is turned
    t.fitNames = () => { for (const el of root.document.querySelectorAll('.mt-sc .t')){ el.style.fontSize = ''; let px = parseFloat(root.getComputedStyle(el).fontSize) || 16; for (let k = 0; k < 12 && el.scrollWidth > el.clientWidth + 1 && px > 11; k++){ px -= 0.75; el.style.fontSize = px + 'px'; } } };
    try { t.fitNames(); if (root.addEventListener){ root.addEventListener('resize', t.fitNames); } } catch(e){}
    t.playback.play();
  }
  // ---------- viewer ----------
  function openViewer(m, stateOf, review, opts){
    const S = C.S, st = stateOf || S.state;   // stateOf: the copy of the game a preview friendly was played in (previewMatch below)
    opts = opts || {};
    let pres;
    try { pres = opts.pres || MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); }   // (Stage S, S-d: opts.pres, a half already built; opts.from, the second to start from)
    catch(err){ console.error('matchday capture failed', err); return null; }
    // the football is planned once, up front (a few hundred milliseconds); the screen opens first so
    // the tap feels immediate, then the plan is built and playback starts
    const v = { pres, scene: null, renderer: null, playback: null, lastDraw: 0, reduced: reducedMotion(), done: false, stat: {}, building: true, review: reviewWindow(pres, review), startAt: opts.from || 0 };
    S.md.viewer = v;
    C.go('matchview');
    const commEl = C.$('#md-comm'); if (commEl) commEl.textContent = 'Preparing the match...';
    root.setTimeout(() => { if (!S.md || S.md.viewer!==v) return; try { startViewer(v, m); } catch(err){ console.error('matchday build failed', err); C.toast('Could not build the match view. Showing the result.'); act('md-fulltime', {}); } }, 30);
    return v;
  }
  // The developer's free-kick review (stage B2; development builds only: ui.html decides who may ask). One direct free
  // kick of a friendly is watched on its own: from a few seconds before the foul to a few after what came of the kick.
  // review: { minute, takerId } names the kick in the match's record.
  // Stage B2 (John, 5 December 2026, 15:03: "Please provide a comparison in the next preview so I can assess whether the
  // wider camera makes the players too small on my Galaxy"): at the end of a reviewed free kick on a phone, the same kick
  // again with the other camera. Long free kicks only differ; a closer one keeps its camera either way.
  const zoomAgain = () => ((root.innerWidth||1000) < 700 || (root.innerHeight||1000) < 500)? `<button class="b" data-a="md-fkzoom">${MD.iso.fkZoom===false? 'Again, wider camera' : 'Again, normal camera'}</button>` : '';
  function reviewWindow(pres, review){
    if (!review) return null;
    // stage C1: a moment of movement (the movement review): seven seconds before it to five after
    if (review.kind==='move') return { a: Math.max(0, review.at - 7), b: review.at + (review.span || 5), kick: null, move: true, replays: !!review.replays };   // (span, replays: Stage D, D-c, a goal with its replay)
    // stage B4: a shoot-out, from the end of extra time to the winners round their hero
    if (review.kind==='so'){ const a = pres.events.find(e => e.type===EV.PENALTIES), b = pres.events.find(e => e.type===EV.SHOOTOUT_RESULT); return (a && b && pres.events.some(e => e.type===EV.SHOOTOUT_KICK))? { a: Math.max(0, a.matchSecond - 4), b: b.matchSecond + 0.5, kick: null, so: true } : null; }
    const type = review.kind==='pen'? EV.PENALTY : EV.FREE_KICK, sp = review.kind==='pen'? 'pen' : 'fk';   // (stage B3: a penalty, from the penalty review)
    const g = pres.events.find(e => e.type===type && e.playerId===String(review.takerId) && Math.abs(Math.ceil((e.kickAt||e.matchSecond)/60) - review.minute) <= 1);
    if (!g) return null;
    const mine = pres.events.filter(e => e.chanceId && e.chanceId===g.chanceId);
    const a = Math.min(...mine.map(e => e.matchSecond - (e.duration||0))) - 5, kick = mine.find(e => e.setPiece===sp && e.duration);
    return { a: Math.max(0, a), b: Math.max(...mine.map(e => e.matchSecond), kick? kick.matchSecond : 0) + (kick && kick.type===EV.GOAL? 9 : 4.5), kick: kick? kick.matchSecond : null, pen: sp==='pen' };
  }
  // Stage Q, Q-c2, step 4 (John, 19 December 2026, 12:01: "prepare appropriate graphical resources in small pieces while the manager
  // reviews the Pre-match screen"): the stands' crowd for the match about to be played, at the scale the last match opened at (16,
  // the phone's, before any), made a piece at a time when the browser is idle and only while still(): a few milliseconds a piece,
  // so a tap is never kept waiting. What is made is kept under the match's own seed and shirt colours, so a different match, or
  // different shirts, simply finds nothing made for it. Nothing is played, no random number is drawn and nothing is saved.
  function prepareAhead(look, still){
    const ST = MD.iso && MD.iso.stadium; if (!look || !ST || !ST.crowdJobs) return 0;
    // (in the style the match view will draw in: the first match after opening has not set it yet)
    { const AS = MD.isoAssets, want = MD.isoDefaultStyle || 'B'; if (AS && AS.getStyle && AS.getStyle()!==want && (!AS.expects || AS.expects(want))) AS.setStyle(want); }
    const token = prepareAhead.token = (prepareAhead.token || 0) + 1, jobs = ST.crowdJobs(MD.openingP || 16, look.seed, look.colours), total = jobs.length; prepareAhead.look = look;
    const now = () => (root.performance && root.performance.now)? root.performance.now() : Date.now();
    const later = fn => (root.requestIdleCallback? root.requestIdleCallback(fn, { timeout: 250 }) : root.setTimeout(fn, 40));
    const step = () => { if (token!==prepareAhead.token || !still()) return; const t0 = now(); try { while (jobs.length && now() - t0 < 4) jobs.shift()(); } catch (e){ jobs.length = 0; } prepareAhead.done = total - jobs.length; if (jobs.length) later(step); };
    prepareAhead.done = 0; later(step); return total;
  }
  function startViewer(v, m){
    const S = C.S; const pres = v.pres;
    const t0 = (root.performance && root.performance.now)? root.performance.now() : Date.now();
    // Stage Q, Q-c2, step 3: a first half keeps its carry-over (the scene decides: only a first half has one), and the second half
    // of the same match is built from it, unless it does not fit (the scene then builds from the kick-off, as before). At most two
    // are kept (two managers' matches in one week), each dropped once its second half is built.
    const carries = MD.ui.carries || (MD.ui.carries = new Map());
    const second = !!(v.startAt && MD.PERIODS && v.startAt===MD.PERIODS.regulation.half);
    const carry = second? carries.get(pres.matchId) || null : null;
    const scene = MD.createScene(pres, carry? { resume: carry } : { carry: true }); v.scene = scene; v.building = false;
    if (second) carries.delete(pres.matchId);
    if (scene.carry){ carries.delete(pres.matchId); carries.set(pres.matchId, scene.carry); while (carries.size > 2) carries.delete(carries.keys().next().value); }
    v.stat.resumed = !!scene.resumed;
    v.stat.buildMs = Math.round(((root.performance && root.performance.now)? root.performance.now() : Date.now()) - t0);
    mountRenderer(getView());
    const us = C.user(); const usHome = pres.teams.home.clubId===us.id;
    const log = C.$('#md-log'), comm = C.$('#md-comm');
    let badgeTimer = null;
    const badge = (html, ms) => { const b = C.$('#md-badge'); if (!b) return; b.innerHTML = html; b.hidden = false; if (badgeTimer) clearTimeout(badgeTimer); badgeTimer = setTimeout(() => { b.hidden = true; }, ms); };
    const lineFor = (e, score) => {
      const team = e.teamId===pres.teams.home.id? pres.teams.home : e.teamId===pres.teams.away.id? pres.teams.away : null;
      const ours = team && team.clubId===us.id;
      const min = e.minute || Math.min(120, Math.floor(e.matchSecond/60)+1);
      switch (e.type){
        case EV.GOAL: if (e.confirmAt) return { cls:'dim', html: `${min}' In the net: the defenders appeal` };   // (Stage D, D-b: the goal itself is logged at the referee's decision)
          return { cls: ours? 'us':'', html: `${min}' GOAL ${C.esc(e.playerName||'')} (${C.esc(team.short)}) ${score.home}-${score.away}` };
        case EV.CARD: return { cls: ours? 'us':'', html: `<span class="dim">${min}'</span> ${e.card==='red'? (e.second? '<span class="mark">SECOND YELLOW, SENT OFF</span>' : '<span class="mark">RED CARD</span>') : 'Booked'} ${C.esc(e.playerName||'')} (${C.esc(team.short)})` };
        case EV.HALF_TIME: return { cls:'dim', html: `Half-time ${score.home}-${score.away}` };
        // Stage S, S-d: a change and an injury, as the crowd sees them
        case EV.SUBSTITUTION: { const on = pres.players.find(x => x.id===e.onId) || {}, off = pres.players.find(x => x.id===e.playerId) || {};
          return { cls: ours? 'us' : '', html: `<span class="dim">${e.why==='half-time'? 'HT' : min+"'"}</span> Substitution (${C.esc(team? team.short : '')}): ${C.esc(on.name||'')} on for ${C.esc(off.name||'')}${e.why==='injury'? ', injured' : ''}` }; }
        case EV.INJURY: { const pl = pres.players.find(x => x.id===e.playerId) || {}; return { cls: ours? 'us' : '', html: `<span class="dim">${min}'</span> <span class="mark">Injured</span> ${C.esc(pl.name||'')} (${C.esc(team? team.short : '')})${e.leaves? ', off with no change left' : ''}` }; }
        // Stage D, D-a: a man caught offside, and a goal disallowed, as the referee gives them
        case EV.OFFSIDE: { const pl = pres.players.find(x => x.id===e.playerId) || {}; return { cls:'dim', html: `${min}' Offside: ${C.esc(pl.name||'')} (${C.esc(team? team.short : '')})` }; }
        case EV.NO_GOAL: { const pl = pres.players.find(x => x.id===e.playerId) || {}; return { cls: ours? 'us' : '', html: `<span class="dim">${min}'</span> <span class="mark">NO GOAL</span> ${C.esc(pl.name||'')} (${C.esc(team? team.short : '')}): ${e.reason==='foul'? 'a foul on the goalkeeper' : 'offside'}` }; }
        // Stage D, D-b: the referee asks his linesman, the decision after it, a penalty appeal, a confrontation
        case EV.CONSULT: return { cls:'dim', html: `${min}' The referee consults his linesman` };
        case EV.DECISION: { if (e.decision==='stands'){ const pl = pres.players.find(x => x.id===e.playerId) || {}; return { cls: ours? 'us' : '', html: `${min}' GOAL ${C.esc(pl.name||'')} (${C.esc(team? team.short : '')}) ${score.home}-${score.away} <span class="dim">(it stood after the referee consulted his linesman)</span>` }; }
          return e.consulted? { cls:'dim', html: `${min}' No penalty: play on` } : null; }
        case EV.APPEAL: { const pl = pres.players.find(x => x.id===e.playerId) || {}; return { cls:'dim', html: `${min}' Penalty appeal turned down: ${C.esc(pl.name||'')} (${C.esc(team? team.short : '')})` }; }
        case EV.CONFRONTATION: { const a = pres.players.find(x => x.id===e.playerId) || {}, b = pres.players.find(x => x.id===e.otherId) || {}; return { cls:'dim', html: `${min}' ${C.esc(b.name||'')} and ${C.esc(a.name||'')} square up` }; }
        case EV.FULL_TIME: return { cls:'dim', html: C.esc(e.text) };
        case EV.ET_START: return e.matchSecond===5400? { cls:'dim', html:'Extra time' } : null;
        case EV.ET_END: return { cls:'dim', html: `End of extra time ${score.home}-${score.away}` };
        case EV.SHOOTOUT_RESULT: return { cls: ours? 'us':'', html: C.esc(e.text) };
        // stage B4: each kick of the shoot-out with the score of the shoot-out so far, never who has won until the end
        case EV.SHOOTOUT_KICK: return { cls:'dim', html: `${e.so && e.so.sudden? 'Sudden death. ' : ''}Penalty ${e.so? e.so.n : ''}: ${C.esc((pres.players.find(x => x.id===e.playerId) || {}).name || '')} (${C.esc(team? team.short : '')})` };
        case EV.SHOOTOUT_SHOT: { const sc = (e.fk && e.fk.score) || [0, 0]; const w = e.outcome==='goal'? 'scores' : e.outcome==='saved'? 'saved' : e.outcome==='woodwork'? (e.woodwork==='bar'? 'off the bar' : 'off the post') : (e.miss==='over'? 'over the bar' : 'wide');
          return { cls: ours && e.outcome==='goal'? 'us' : '', html: ` ${C.esc(w)}. Penalties ${sc[0]}-${sc[1]}` }; }
        default: return null;
      }
    };
    let lastBoard = '';
    const soShots = pres.events.filter(e => e.type===EV.SHOOTOUT_SHOT), soStartAt = (pres.events.find(e => e.type===EV.PENALTIES) || { matchSecond: Infinity }).matchSecond;
    const board = (s, drawn, ff) => {
      const onBall = drawn && drawn.ball.carrierId? drawn.players.find(x=>x.id===drawn.ball.carrierId) : null;
      const key = s.clock.label+'|'+s.score.home+'|'+s.score.away+'|'+s.phaseLabel+'|'+(onBall? onBall.id : '')+'|'+(ff? 1:0)+'|'+(soShots.length? soShots.filter(x => x.matchSecond <= s.t + 0.05).length + (s.t >= soStartAt? 'p' : '') : '');
      if (key===lastBoard) return; lastBoard = key;
      const sc = C.$('#md-score'); if (sc) sc.textContent = s.score.home+' - '+s.score.away;
      // stage B4: the shoot-out's scoreboard, each side's kicks as they are taken (a filled circle scored, a cross missed, an empty
      // circle still to come of the first five); it changes only when a kick has been dealt with, so it never runs ahead
      const so = C.$('#md-so'); if (so){ const done = soShots.filter(x => x.matchSecond <= s.t + 0.05); const show = s.t >= soStartAt && soShots.length > 0; so.hidden = !show;
        if (show){ const mark = x => x.outcome==='goal'? '<span class="k g" aria-label="scored">●</span>' : '<span class="k x" aria-label="missed">✕</span>';
          const row = side => { const mine = done.filter(x => x.fk && x.fk.side===side), first = mine.slice(0, 5).map(mark); for (let i = first.length; i < 5; i++) first.push('<span class="k o" aria-label="to come">○</span>');
            const sd = mine.slice(5); return first.join('') + (sd.length? '<span class="k sd"> | </span>' + (sd.length > 2? '<span class="k sd">…</span>' : '') + sd.slice(-2).map(mark).join('') : ''); };   // sudden death: its last two kicks after a bar, smaller, so a 360-pixel phone holds it
          const sco = done.length? done[done.length-1].fk.score : [0, 0];
          so.classList.toggle('sd', done.length > 10);
          so.innerHTML = `<span class="r">${row('H')}</span><span class="m">Penalties ${sco[0]} - ${sco[1]}</span><span class="r a">${row('A')}</span>`; } }
      const ck = C.$('#md-clock'); if (ck){ ck.textContent = (ff? '\u25B6\u25B6 ' : '')+s.clock.label+(s.clock.extraTime? ' ET' : '')+'  '+s.phaseLabel+(onBall && !ff? '  \u00b7  '+onBall.name : ''); ck.classList.toggle('ff', !!ff); }
    };
    const goalTimes = pres.events.filter(e => e.type===EV.GOAL).map(e => e.matchSecond);
    const look = MD.lookAhead(scene, goalTimes, () => v.playback.timeMap().segs);
    v.playback = MD.createPlayback(pres, {
      include: v.review? [{ a: v.review.a, b: v.review.b }] : null,
      replays: () => (!v.review || v.review.replays) && replaysOn() && !v.skipping,   // (Stage D, D-c: a review shows them only when it is a replay's own review)
      onReplay: (r, state) => { const el = C.$('#md-replay'); if (el) el.hidden = !r; const st = C.$('#md-stage'); if (st) st.classList.toggle('replaying', !!r); if (r){ const b = C.$('#md-badge'); if (b) b.hidden = true; } },
      onFrame: (sec, state) => {
        // the review stops where its free kick ends: watch it again, or go back to the list
        if (v.review && !v.done && sec >= v.review.b){ v.done = true; v.playback.pause(); MD.audio.stop(); const act = C.$('#act'); if (act) act.innerHTML = `<button class="b" data-a="md-review-again">Watch it again</button>${zoomAgain()}<button class="b" data-a="md-fulltime">Back to the list</button>`; }
        const now = (root.performance && root.performance.now)? root.performance.now() : Date.now();
        if (v.reduced && now - v.lastDraw < 200 && !state.ended) return;
        v.lastDraw = now;
        const s = scene.getSceneAt(state.sceneSecond===undefined? sec : state.sceneSecond);   // the picture
        if (v.renderer){
          const m0 = v.meter && !v.meter.done? root.performance.now() : 0;
          try { v.renderer.render(s, { fastForward: state.fastForward, speed: state.speed, reducedMotion: v.reduced, names: namesOn(), sinceCut: state.sinceCut, segment: (state.segA!==undefined && !state.segFF)? { a: state.segA, b: state.segB } : null }); if (m0) v.meter.draws.push(root.performance.now() - m0); }
          catch(err){ if (!viewFailed(v, err)) return; }   // the view broke: another one takes over, or the match gives way to its result
        }
        board(scene.getSceneAt(sec), s, state.fastForward);                                     // the clock and score (the clock races during a fast-forward)
        // The view is told what to get ready for (MD.lookAhead): a goal a few seconds off, so that the stands it shows
        // have their risen painting ready when the ball goes in, and where the next cut will land, so that it can choose
        // its scale, paint that ground and make the players' pictures for it ahead of time.
        if (v.renderer && v.renderer.prepare){
          const at = state.sceneSecond===undefined? sec : state.sceneSecond; const la = look(at, state);
          if (la.wave!==undefined && v.waveFor!==la.wave && v.renderer.expectWave){ v.waveFor = la.wave; try { v.renderer.expectWave(); } catch(e){} }
          if (la.target!==undefined && v.prepFor!==la.target){ v.prepFor = la.target; try { v.renderer.prepare(scene.getSceneAt(la.target), { segment: la.seg, sceneAt: tt => scene.getSceneAt(tt) }); } catch(e){} }
        }
      },
      onLine: (l) => { if (comm) comm.textContent = l.text; if (l.badge==='flag' && !v.skipping) badge(`<span class="sw flag"></span>THE FLAG IS UP`, 1600); },   // (Stage Q, Q-b2, V10: the flag before a goal disallowed, noted as it goes up)
      onEvent: (e) => {
        const s = scene.getSceneAt(e.matchSecond);
        const line = lineFor(e, s.score);
        if (line && log){ log.insertAdjacentHTML('beforeend', `<div class="${line.cls}">${line.html}</div>`); log.scrollTop = log.scrollHeight; }
        // a badge over the picture for the moments that must not be missed: a card (with its colour) and a goal
        if (e.type===EV.SUBSTITUTION && !v.skipping){ const on = pres.players.find(x => x.id===e.onId) || {}, off = pres.players.find(x => x.id===e.playerId) || {}; const sn = n => { const w = String(n||'').trim().split(/\s+/); return w.length<2? (w[0]||'') : w[0].charAt(0)+'. '+w.slice(1).join(' '); };   // (two lines, the names short: it fits a phone held upright)
          badge(`SUBSTITUTION${e.why==='half-time'? ' AT HALF-TIME' : ''}\n${C.esc(on.shirtNo||'')} ${C.esc(sn(on.name))} on, ${C.esc(off.shirtNo||'')} ${C.esc(sn(off.name))} off`, 4200); }   // (Stage S, S-d)
        if ((e.type===EV.CARD || (e.type===EV.GOAL && !e.confirmAt)) && !v.skipping){   // not for what Skip jumps past: the log has it, and the picture is already at full time
          const team = e.teamId===pres.teams.home.id? pres.teams.home : pres.teams.away;
          const html = e.type===EV.CARD? `<span class="sw ${e.card==='red'? 'red' : 'yel'}"></span>${e.card==='red'? (e.second? 'SECOND YELLOW: SENT OFF' : 'RED CARD') : 'BOOKED'}  ${C.esc(e.playerName||'')}` : `GOAL!  ${C.esc(e.playerName||team.short)}  ${s.score.home} - ${s.score.away}`;
          badge(html, e.type===EV.CARD? 4200 : 3600);
        }
        // Stage D, D-a: a man caught offside: a short note over the picture as the referee blows (the linesman's flag may be on the far
        // touchline, out of a phone's close picture)
        if (e.type===EV.OFFSIDE && !v.skipping){ const pl = pres.players.find(x => x.id===e.playerId) || {}; const w = String(pl.name||'').trim().split(/\s+/), sn = w.length<2? (w[0]||'') : w[0].charAt(0)+'. '+w.slice(1).join(' ');
          badge(`<span class="sw flag"></span>OFFSIDE  ${C.esc(sn)}`, 2800); }
        // Stage D, D-a: a goal disallowed: the decision over the picture, as prominent as a goal's (the scoreboard does not change)
        if (e.type===EV.NO_GOAL && !v.skipping){ const pl = pres.players.find(x => x.id===e.playerId) || {}; const w = String(pl.name||'').trim().split(/\s+/), sn = w.length<2? (w[0]||'') : w[0].charAt(0)+'. '+w.slice(1).join(' ');
          badge(`<span class="sw no"></span>NO GOAL\n${e.reason==='foul'? 'FOUL ON THE GOALKEEPER' : 'OFFSIDE'}  ${C.esc(sn)}`, 4800); }
        // Stage D, D-b: the referee goes to his linesman (a note over the picture while they talk; the crowd murmurs), and the decision
        // after it where no other note gives it (the penalty, the red card and a goal disallowed have their own)
        if (e.type===EV.CONSULT && !v.skipping){ badge(`<span class="sw flag"></span>THE REFEREE CONSULTS\nHIS LINESMAN`, 3000); const st = v.playback.state(), rate = (v.playback.timeMap().highlightRate || 1.7)*(st.speed || 1); MD.audio.murmur((e.decideAt - e.matchSecond)/rate); }
        if (e.type===EV.DECISION && e.decision==='stands' && !v.skipping){ const pl = pres.players.find(x => x.id===e.playerId) || {}; badge(`GOAL!  ${C.esc(pl.name||'')}  ${s.score.home} - ${s.score.away}<br>THE GOAL STANDS`, 3800); MD.audio.goal(); }
        if (e.type===EV.DECISION && e.decision==='playon' && e.consulted && !v.skipping) badge(`NO PENALTY\nPLAY ON`, 2800);
        // stage B2: a direct free kick is given (the whistle for the foul, the hush, the noise building to the kick)
        if (e.type===EV.FOUL && e.setPiece==='fk' && !v.skipping){ const g = pres.events.find(x => x.type===EV.FREE_KICK && x.matchSecond > e.matchSecond && x.matchSecond < e.matchSecond + 5);
          if (g && g.kickAt){ const st = v.playback.state(), rate = (v.playback.timeMap().highlightRate || 1.7)*(st.speed || 1); const w = v.scene.windows.find(x => x.kind==='freekick' && x.phase==='run' && x.fk.eventId===g.id); MD.audio.freeKick(((w? w.from : g.kickAt - 1) - e.matchSecond)/rate, (g.kickAt - e.matchSecond)/rate); } }
        // stage B3: a penalty is given (the long blast, the roar, the hush, the noise rising through the run-up)
        if (e.type===EV.FOUL && e.setPiece==='pen' && !v.skipping){ const g = pres.events.find(x => x.type===EV.PENALTY && x.matchSecond > e.matchSecond && x.matchSecond < e.matchSecond + 5);
          if (g && g.kickAt){ const st = v.playback.state(), rate = (v.playback.timeMap().highlightRate || 1.7)*(st.speed || 1); const w = v.scene.windows.find(x => x.kind==='penalty' && x.phase==='run' && x.fk.eventId===g.id); MD.audio.penalty(((w? w.from : g.kickAt - 1.5) - e.matchSecond)/rate, (g.kickAt - e.matchSecond)/rate, !!(g.pen && g.pen.tense)); } }
        // stage B4: the shoot-out (the hush and the rise for each kick; a roar for each one scored; the gasp for one missed or saved)
        if (e.type===EV.SHOOTOUT_KICK && !v.skipping && e.kickAt){ const st = v.playback.state(), rate = (v.playback.timeMap().highlightRate || 1.7)*(st.speed || 1); const w = v.scene.windows.find(x => x.kind==='shootout' && x.phase==='run' && x.fk.eventId===e.id); MD.audio.shootOutKick(((w? w.from : e.kickAt - 1.5) - e.matchSecond)/rate, (e.kickAt - e.matchSecond)/rate, Math.min(1, ((e.so && e.so.n) || 1)/10 + (e.so && e.so.can? 0.3 : 0))); }
        if (e.type===EV.SHOOTOUT_SHOT && !v.skipping){ if (e.outcome==='goal') MD.audio.goal(); else if (e.outcome==='woodwork') MD.audio.woodwork(); else MD.audio.chance(); }
        if (e.type===EV.SHOOTOUT_RESULT && !v.skipping) MD.audio.goal();
        if (e.type===EV.GOAL && !e.confirmAt) MD.audio.goal(); else if (e.type===EV.GOAL) MD.audio.chance();
        else if (e.type===EV.KICK_OFF || e.type===EV.SECOND_HALF || e.type===EV.ET_START) MD.audio.whistle('start');
        else if (e.type===EV.HALF_TIME || e.type===EV.ET_HALF || e.type===EV.ET_END) MD.audio.whistle('half');
        else if (e.type===EV.FULL_TIME) MD.audio.whistle('end');
        else if (e.type===EV.OFFSIDE) MD.audio.whistle('foul');
        else if (e.type===EV.NO_GOAL){ MD.audio.whistle('foul'); MD.audio.chance(); }
        else if (e.type===EV.APPEAL || e.type===EV.CONFRONTATION) MD.audio.chance();   // (Stage D, D-b)
        else if (e.type===EV.CONSULT && (e.subject==='red' || e.subject==='penalty')) MD.audio.whistle('foul');   // (Stage D, D-b: play stopped for the linesman's flag)
        else if (e.type===EV.SHOT_POST) MD.audio.woodwork();
        else if (e.type===EV.SHOT_SAVED || e.type===EV.SHOT_WIDE || e.type===EV.SHOT_BLOCKED){   // (Stage D, D-c: the crowd as big as the chance, a little more late on in a close game)
          if (MD.chanceSize && MD.stageDOn && MD.stageDOn() && MD.STYLE.dc!==false){ const sc = scene.getSceneAt(e.matchSecond).score, close = Math.abs(sc.home - sc.away) <= 1, late = e.matchSecond > MD.PERIODS.regulation.end - 15*60; MD.audio.chance(MD.chanceSize(e)*(close && late? 1.15 : 1)); }
          else MD.audio.chance(); }
      },
      onState: (state) => { const b = C.$('#md-play'); if (b) b.textContent = state.playing? 'Pause' : (state.ended? 'Ended' : 'Play'); for (const x of [1,2,4]){ const sb = C.$('#md-speed-'+x); if (sb) sb.classList.toggle('on', state.speed===x); } },
      onEnd: () => { v.done = true; /*DEV<*/if (v.meter && !v.meter.done) meterFinish(v); /*>DEV*/MD.audio.stop(); const act = C.$('#act'); if (act) act.innerHTML = `<button class="b" data-a="md-fulltime">${S.md && S.md.half? 'Half-time team talk' : 'Full time'}</button>`; },
    });
    // Turning the phone (or resizing the window) while nothing is playing: every view sizes its canvas again, which clears
    // it, and a paused or finished match sends no frames. The picture is put back here for all four views, a moment after
    // they have resized (the isometric view also redraws itself at once; drawing it again changes nothing).
    if (root.addEventListener){
      v.onResize = () => { if (v.resizeT) root.clearTimeout(v.resizeT); v.resizeT = root.setTimeout(() => {
        v.resizeT = 0; const cur = C.S.md && C.S.md.viewer; if (cur!==v || !v.renderer || !v.playback) return;
        const st = v.playback.state(); if (st.playing) return;
        v.renderer.render(scene.getSceneAt(st.sceneSecond===undefined? st.matchSecond : st.sceneSecond), { fastForward: false, speed: st.speed, reducedMotion: v.reduced, names: namesOn() });
      }, 120); };
      root.addEventListener('resize', v.onResize);
    }
    // the painted art must have decoded before the clock starts (normally it has, preloaded at boot): until then the
    // renderer draws its holding frame; six seconds at most, after which the match is shown with the generated figures
    // and stands wherever the painted ones are still missing (they take over as they arrive)
    const go = () => {
      if (S.md.viewer!==v || v.started) return; v.started = true;
      MD.audio.start();
      // review aid: ?t=1640 opens the first match watched at that match second (once), so an incident can be found again
      try { const q = new URLSearchParams(root.location.search||''); const tq = q.get('t'); if (tq!==null && isFinite(+tq) && !MD.ui._seeked){ MD.ui._seeked = true; v.playback.seek(Math.max(0, +tq)); } } catch(e){}
      if (v.review) v.playback.seek(v.review.a);
      else if (v.startAt) v.playback.seek(v.startAt - 0.1);   // (Stage S, S-d: the second half, from the restart: just before it, so that the restart and the changes made at half-time are announced)
      // the pictures of the first strides are made before the clock starts, not on the frames that first show them
      try { if (v.renderer && v.renderer.warm){ const p0 = v.playback.state(); v.renderer.warm(tt => scene.getSceneAt(tt), p0.sceneSecond===undefined? (p0.matchSecond||0) : p0.sceneSecond, 3, (p0.segA!==undefined && !p0.segFF)? { a: p0.segA, b: p0.segB } : null); } } catch(e){}
      v.playback.play();
      /*DEV<*/if (MD.ui.measuring) meterStart(v);/*>DEV*/
      if (C.Track) C.Track.send('match_watched', { competition: pres.competition.kind, extra: pres.official.extra||'none', view: getView(), reduced_motion: v.reduced, build_ms: v.stat.buildMs });
    };
    const ready = (v.renderer && typeof v.renderer.ready==='function')? v.renderer.ready() : null;
    if (!ready || (v.renderer.isReady && v.renderer.isReady())) go();
    else { if (comm) comm.textContent = 'Preparing the ground...'; const cap = root.setTimeout(() => { if (S.md.viewer===v && v.renderer && v.renderer.proceed) v.renderer.proceed(); if (comm && comm.textContent==='Preparing the ground...') comm.textContent = ''; go(); }, 6000); ready.then(() => { root.clearTimeout(cap); if (comm && comm.textContent==='Preparing the ground...') comm.textContent = ''; go(); }, () => go()); }
  }
  // Mounting a view. If the one asked for cannot start (or has already broken in this match), the next is tried, Pixels
  // first: a match is never lost to a broken view. The stored choice of view is not changed by a fallback.
  const FALLBACK = ['pixelart', 'canvas2d', 'wireframe'];
  function mountRenderer(id){
    const v = C.S.md && C.S.md.viewer; if (!v) return;
    const stage = C.$('#md-stage'); if (!stage) return;
    if (v.renderer){ try { v.renderer.dispose(); } catch(e){} v.renderer = null; }
    const broken = v.broken || {}; const wanted = MD.renderers[id]? id : 'pixelart';
    const order = [wanted].concat(FALLBACK.filter(k => k!==wanted && MD.renderers[k])).filter(k => !broken[k]);
    const state = v.playback? v.playback.state() : { matchSecond:0, sceneSecond:0, fastForward:false, speed:1 };
    let def = null, lastErr = null;
    for (const k of order){
      const d = MD.renderers[k]; let r = null;
      try {
        r = d.create({ onSelect: pl => { const comm = C.$('#md-comm'); if (comm) comm.textContent = pl.name+', '+({GK:'goalkeeper',DEF:'defender',MID:'midfielder',FWD:'forward'}[pl.role]||pl.role)+', number '+pl.shirtNo+'.'; } });
        r.mount(stage, v.pres);
        if (v.scene) r.render(v.scene.getSceneAt(state.sceneSecond===undefined? state.matchSecond : state.sceneSecond), { fastForward: state.fastForward, speed: state.speed, reducedMotion: v.reduced });
        v.renderer = r; v.viewId = k; def = d; break;
      } catch(err){
        lastErr = err; console.error('matchday view could not start: '+k, err); (v.broken || (v.broken = {}))[k] = true;
        try { if (r && r.dispose) r.dispose(); } catch(e){}
        try { const left = stage.querySelectorAll? stage.querySelectorAll('canvas') : []; for (let i=0; i<left.length; i++) left[i].parentNode.removeChild(left[i]); } catch(e){}
      }
    }
    if (!def) throw (lastErr || new Error('no match view could start'));
    if (v.viewId!==wanted && !v.toldFallback){ v.toldFallback = true; C.toast('The '+((MD.renderers[wanted]||{}).name||'chosen')+' view could not be shown. Showing '+def.name+' instead.'); }
    const cb = C.$('#md-camera'); if (cb){ const has = typeof v.renderer.setCamera==='function'; cb.style.display = has? '' : 'none'; if (has) labelCamera(cb, v.renderer.getCamera()); }
    const vb = C.$('#md-view'); if (vb) labelView(vb, def);
  }
  // A view that throws while a match is being shown. The first time, the next view takes over where the match is (true is
  // returned: carry on). If nothing can show the match, the viewer closes onto the result (false).
  function viewFailed(v, err){
    console.error('matchday view failed while showing a match: '+v.viewId, err);
    (v.broken || (v.broken = {}))[v.viewId] = true;
    try { mountRenderer(v.viewId); return true; }
    catch(e){ C.toast('The match could not be shown. Showing the result.'); root.setTimeout(() => { if (C.S.md && C.S.md.viewer===v) act('md-fulltime', {}); }, 0); return false; }
  }
  /*DEV<*/   // (Stage Q, Q-b5a, UI04: the measuring screen is in a development file only; build.py takes what lies between a pair of DEV marks out of the customer game)
  // ---- the measuring screen (Phase 3 brief, E01 and E02: frame pacing on the device itself) ----
  // Switched on from the What's new screen for the next match watched. For sixty seconds of play it times every
  // animation frame the browser gives the page (so the whole screen is in it, not only the drawing) and the drawing of
  // each match frame, then pauses the match and shows the figures over the stage for a screenshot. Nothing is stored in
  // the game and nothing is sent anywhere.
  const METER_SECONDS = 60;
  const pct = (sorted, q) => sorted.length? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length*q))] : 0;
  function meterStats(M){
    const d = M.deltas.slice().sort((a, b) => a - b), w = M.draws.slice().sort((a, b) => a - b); const total = d.reduce((x, y) => x + y, 0), n = d.length;
    const r1 = x => Math.round(x*10)/10; const cvs = C.$('#md-stage canvas'); const v = M.viewer; const mem = root.performance && root.performance.memory;
    return { seconds: r1(total/1000), frames: n, fps: n? r1(1000*n/total) : 0, typicalMs: r1(pct(d, 0.5)), p95Ms: r1(pct(d, 0.95)), p99Ms: r1(pct(d, 0.99)), worstMs: r1(d.length? d[d.length - 1] : 0),
      slow30: d.filter(x => x > 34).length, slow20: d.filter(x => x > 50).length, drawAvgMs: w.length? r1(w.reduce((x, y) => x + y, 0)/w.length) : 0, drawP95Ms: r1(pct(w, 0.95)), drawWorstMs: r1(w.length? w[w.length - 1] : 0),
      screen: (root.innerWidth||0)+'x'+(root.innerHeight||0)+' at '+r1(root.devicePixelRatio||1), stage: cvs? cvs.width+'x'+cvs.height : '', view: v.viewId||'', camera: v.renderer && v.renderer.getCamera? v.renderer.getCamera() : '',
      tiles: v.renderer && v.renderer.worldTiles? v.renderer.worldTiles() : null, heapMB: mem && mem.usedJSHeapSize? r1(mem.usedJSHeapSize/1048576) : null, version: C.version||'', agent: (root.navigator && root.navigator.userAgent)||'' };
  }
  function meterFinish(v){
    const M = v.meter; if (!M || M.done) return; M.done = true; MD.ui.measuring = false;
    const st = meterStats(M); MD.ui.lastMeasure = st; try { console.log('sm91 frame rate', JSON.stringify(st)); } catch(e){}
    try { if (v.playback && v.playback.state().playing) v.playback.pause(); } catch(e){}
    const met = st.fps >= 30 && Math.round(st.p95Ms) <= 33; /* a frame of two refreshes of a 60 Hz screen is 33.3 ms and reads as 33.3 or 33.4: that is 30 a second, not slower */ const el = C.$('#md-meter'); if (!el) return;
    el.className = 'md-meter card';
    el.innerHTML = '<b>FRAME RATE</b> over '+st.seconds+' s of play\n'
      + '<b>'+st.fps+'</b> frames a second on average\n'
      + 'A frame takes '+st.typicalMs+' ms typically; the slowest 5% take '+st.p95Ms+' ms or more, the slowest 1% '+st.p99Ms+' ms; the worst '+st.worstMs+' ms\n'
      + 'Longer than 34 ms (slower than 30 a second): '+st.slow30+' of '+st.frames+' frames'+(st.slow20? '; longer than 50 ms: '+st.slow20 : '')+'\n'
      + 'Drawing a match frame: '+st.drawAvgMs+' ms on average, '+st.drawP95Ms+' ms for the slowest 5%, '+st.drawWorstMs+' ms at worst\n'
      + 'Target of 30 a second with the slowest 5% at 33 ms or less, to the nearest millisecond: <b>'+(met? 'met' : 'NOT met')+'</b>\n'
      + 'Screen '+st.screen+', stage '+st.stage+', '+C.esc(st.view)+' view, camera '+C.esc(String(st.camera))+(st.tiles!==null? ', '+st.tiles+' ground tiles' : '')+(st.heapMB!==null? ', '+st.heapMB+' MB' : '')+'\n'
      + 'Version '+C.esc(st.version)+'\n<span class="dim">'+C.esc(st.agent)+'</span>\n'
      + '<button class="b quiet" data-a="md-measure-close">Close and carry on</button>';
  }
  function meterStart(v){
    const stage = C.$('#md-stage'); if (!stage || !root.requestAnimationFrame) return;
    const M = v.meter = { viewer: v, deltas: [], draws: [], last: 0, total: 0, done: false, shown: -1 };
    let el = C.$('#md-meter'); if (!el){ el = root.document.createElement('div'); el.id = 'md-meter'; stage.appendChild(el); } el.className = 'md-meter'; el.textContent = 'Measuring: '+METER_SECONDS+' s';
    const tick = ts => {
      if (!C.S.md || C.S.md.viewer!==v || M.done) return;
      const playing = v.playback && v.playback.state().playing;
      if (playing && M.last){ const dt = ts - M.last; M.deltas.push(dt); M.total += dt; }
      M.last = playing? ts : 0;                                 // a pause is not a slow frame
      const left = Math.max(0, Math.ceil(METER_SECONDS - M.total/1000)); if (left!==M.shown){ M.shown = left; el.textContent = 'Measuring: '+left+' s'; }
      if (M.total >= METER_SECONDS*1000){ meterFinish(v); return; }
      root.requestAnimationFrame(tick);
    };
    root.requestAnimationFrame(tick);
  }
  /*>DEV*/

  function closeViewer(){
    const S = C.S; if (S.md && S.md.text){ try { if (S.md.text.playback) S.md.text.playback.dispose(); if (S.md.text.fitNames && root.removeEventListener) root.removeEventListener('resize', S.md.text.fitNames); } catch(e){} S.md.text = null; }   // (Stage Q, Q-b5d: the text match)
    const v = S.md && S.md.viewer; if (!v) return;
    if (v.meter && !v.meter.done){ v.meter.done = true; MD.ui.measuring = false; }
    if (v.onResize && root.removeEventListener){ root.removeEventListener('resize', v.onResize); if (v.resizeT) root.clearTimeout(v.resizeT); }
    try { if (v.playback) v.playback.dispose(); } catch(e){}
    try { if (v.renderer) v.renderer.dispose(); } catch(e){}
    MD.audio.stop();
    S.md.viewer = null;
  }

  // ---------- screens ----------
  function screens(){
    const S = C.S, E = C.E, esc = C.esc;
    return {
      matchpick(){
        const st = S.state, u = C.user(); const q = S.md.queue[0]; const m = q.m;
        const us = m.home.id===u.id;
        const where = m.euro && m.euro.final? 'Neutral ground' : m.neutral? 'Neutral ground' : us? 'At home' : 'Away';
        const reduced = reducedMotion();
        return { main: `<h1>Matchday</h1><p class="dim">${compLabel(m, S.results.week)}. ${where}.</p>
          <div class="md-tie"><span class="${us?'hot':''}">${esc(m.home.name)}</span><br><span class="dim" style="font-size:14px">v</span><br><span class="${!us?'hot':''}">${esc(m.away.name)}</span></div>
          ${m.S && S.htSeen && S.htSeen[MD.ui.halfKey(m)]? `<button class="b" data-a="md-watch2">Watch the second half<br><span class="dim">From the restart, with the changes made at half-time.</span></button><button class="b quiet" data-a="md-text2">Text match: the second half<br><span class="dim">About 25 seconds, from the restart, with the changes made at half-time.</span></button><button class="b quiet" data-a="md-watch">Watch the whole match</button>` : `<button class="b" data-a="md-watch">Watch the match<br><span class="dim">About two minutes${reduced? ', with reduced motion' : ''}, a little less with goal replays off. Skip to the result at any time.</span></button><button class="b quiet" data-a="md-text">Text match<br><span class="dim">About 50 seconds. Skip to the result at any time.</span></button>`}
          <button class="b" data-a="md-instant">Instant result</button>
          ${MD.stageDOn && MD.stageDOn()? `<button class="b quiet" data-a="md-replays" id="md-replays-pre" aria-pressed="${replaysOn()}">Goal replays: ${replaysOn()? 'on' : 'off'}</button>` : ''}
          ${C.multi()? `<p class="dim">${esc(C.mgr().managerName)}'s game. Nobody else's result is shown until everyone has had their turn.</p>` : ''}` };
      },
      matchview(){
        const v = S.md.viewer; const p = v.pres; const u = C.user();
        const usH = p.teams.home.clubId===u.id;
        const sound = MD.audio.enabled;
        return { main: `<div class="md-wrap"><div class="md-board"><span class="t ${usH?'hot':''}">${esc(p.teams.home.short)}</span><span class="s" id="md-score" aria-live="polite">0 - 0</span><span class="t a ${!usH?'hot':''}">${esc(p.teams.away.short)}</span></div>
          <div class="md-clock" id="md-clock">00:00  Kick-off</div><div class="md-so" id="md-so" hidden aria-live="polite"></div>
          <div class="md-stage" id="md-stage"><div class="md-badge" id="md-badge" hidden aria-live="polite"></div><div class="md-replay" id="md-replay" hidden><span class="lab" aria-live="polite">REPLAY</span><button class="b" data-a="md-skip-replay">Skip replay</button><button class="b quiet" data-a="md-replays-off">Replays off</button></div></div>
          <div class="md-controls2"><button class="b quiet" data-a="md-camera" id="md-camera">Camera</button><button class="b quiet" data-a="md-view" id="md-view">View</button><button class="b quiet" data-a="md-sound" id="md-sound" aria-pressed="${sound}">Sound: ${sound? 'on' : 'off'}</button><button class="b quiet" data-a="md-names" id="md-names" aria-pressed="${namesOn()}">Names: ${namesOn()? 'on' : 'off'}</button>${MD.stageDOn && MD.stageDOn()? `<button class="b quiet md-wideonly" data-a="md-replays" id="md-replays" aria-pressed="${replaysOn()}">${replaysLabel()}</button>` : ''}</div>
          <div class="md-comm" id="md-comm" aria-live="polite" role="status">${S.md.preview? 'A friendly for the style preview. It does not count.' : S.md.label? esc(S.md.label) : esc(compLabel(S.md.queue[0].m, S.results.week))}${p.official.attendance? ' Attendance '+E.fmt(p.official.attendance)+'.' : ''}</div>
          <div class="md-log" id="md-log" aria-label="Match events"></div></div>`,
          action: `<div class="md-controls"><button class="b" data-a="md-play" id="md-play" aria-label="Play or pause">Pause</button><button class="b quiet on" data-a="md-speed" data-s="1" id="md-speed-1" aria-label="Normal speed">1x</button><button class="b quiet" data-a="md-speed" data-s="2" id="md-speed-2" aria-label="Double speed">2x</button><button class="b quiet" data-a="md-speed" data-s="4" id="md-speed-4" aria-label="Four times speed">4x</button><button class="b quiet" data-a="md-skip">Skip</button></div>` };
      },
      // Stage Q, Q-b5d: the text match. The board stays at the top while the commentary below it is scrolled, and the controls stay at
      // the foot (John, 18:51: "The manager should be able to review earlier commentary without losing access to the scoreboard or
      // playback controls"). Nothing on it moves but text.
      matchtext(){
        const t = S.md.text, p = t.pres, u = C.user(), usH = p.teams.home.clubId===u.id;
        return { main: `<div class="mt" data-half="${t.half? 1 : 0}"><div class="mt-board"><div class="mt-comp"><span>Text match</span><small>${esc(t.label)}${t.half? '. First half' : t.second? '. Second half' : ''}</small></div>
          <div class="mt-sc"><span class="t ${usH? 'us' : ''}">${esc(p.teams.home.name)}</span><span class="s" id="mt-score">0 - 0</span><span class="t a ${!usH? 'us' : ''}">${esc(p.teams.away.name)}</span></div>
          <div class="mt-ck"><span id="mt-clock"><b>0'</b>First half</span><span id="mt-held"></span></div>
          <div class="mt-bar" id="mt-bar" aria-hidden="true"><i id="mt-bar-i"></i>${t.half? '' : `<s style="left:${(MD.PERIODS.regulation.half/MD.text.endOf(p)*100).toFixed(2)}%"></s>`}${MD.text.endOf(p) > MD.PERIODS.regulation.end? `<s style="left:${(MD.PERIODS.regulation.end/MD.text.endOf(p)*100).toFixed(2)}%"></s>` : ''}</div>
          <div class="mt-so" id="mt-so" hidden aria-live="polite"></div></div>
          <div class="mt-feed"><div class="mt-fh"><span>Commentary</span><small>Newest first</small></div><div id="mt-feed" aria-label="Match commentary, newest first"></div></div>
          <p class="sr" id="mt-live" aria-live="polite" role="status"></p></div>`,
          action: `<div class="mt-act"><button class="b quiet" data-a="mt-play" id="mt-play" aria-pressed="false">Pause</button><button class="b quiet" data-a="mt-speed" id="mt-speed" aria-label="Double speed">2x</button><button class="b" data-a="mt-skip">${t.half? 'Skip to half-time' : 'Skip to result'}</button></div>` };
      },
      matchresult(){
        const m = S.md.current; const u = C.user(); const us = m.home.id===u.id;
        const res = m.gH===m.gA && !m.extra? 'Draw' : (m.gH>m.gA || m.extra==='pens-H')===us? 'Win' : 'Defeat';
        const title = m.euro? (m.winner!==undefined? (m.winner===u.id? 'Through' : 'Out') : res) : res;
        const scorers = m.scorers.map(s=>`<div class="${(s.side==='H')===us?'us':''}">${s.min}' GOAL ${esc(s.p.name)} (${esc(s.side==='H'?m.home.short:m.away.short)})${s.et? ' <span class="dim">aet</span>' : ''}</div>`).join('');
        let extra = '';
        if (m.extra==='aet') extra = `<div class="dim">After extra time.</div>`;
        else if (m.extra && m.extra.startsWith('pens')) extra = `<div>Level after extra time. ${esc(m.extra==='pens-H'?m.home.short:m.away.short)} win on penalties.</div>`;
        const agg = m.agg? `<div class="dim">Aggregate ${us? (m.home.id===u.id? `${m.agg.b}-${m.agg.a}` : `${m.agg.a}-${m.agg.b}`) : `${m.agg.b}-${m.agg.a}`}.</div>` : '';
        const reds = (m.cards||[]).filter(c=>c.type==='R').map(c=>`<div class="${(c.side==='H')===us?'us':''}"><span class="mark">Sent off:</span> ${esc(c.p.name)} ${c.min}'</div>`).join('');
        const yellows = (m.cards||[]).filter(c=>c.type==='Y'); const booked = yellows.length? `<div class="dim">Booked: ${yellows.map(c=>esc(c.p.name)).join(', ')}</div>` : '';
        const inj = m.injuries.filter(p=>p.club===u.id);
        // With the match record on, the shell draws the score header (the score between the two clubs, the half-time score, each side's
        // scorers under its own name, who made the goals, the cards). This screen only places it; without the record it is as it was.
        const head = C.fullTime? C.fullTime(m, [m.agg? agg.replace(/<[^>]+>/g, '').replace(/\.$/, '') : '']) : '';
        if (head) return { main: `<p class="dim" style="text-align:center">${compLabel(m, S.results.week)}</p>
          <div class="clock">${title}</div>${head}${inj.length? `<p class="shd-x hot">Injured: ${inj.map(p=>esc(p.name)+' ('+p.injury+' wk)').join(', ')}</p>`:''}`,
          action: `<button class="b" data-a="md-continue">Continue</button>` };
        return { main: `<p class="dim" style="text-align:center">${compLabel(m, S.results.week)}</p>
          <div class="clock">${title}</div>
          <div class="score"><span class="${us?'hot':''}">${esc(m.home.short)}</span> ${m.gH} - ${m.gA} <span class="${!us?'hot':''}">${esc(m.away.short)}</span><small>Attendance ${E.fmt(m.att)}</small></div>
          <div class="events">${scorers||'<div class="dim">No goals.</div>'}${extra}${agg}${reds}${booked}${inj.length? `<div class="hot">Injured: ${inj.map(p=>esc(p.name)+' ('+p.injury+' wk)').join(', ')}</div>`:''}</div>`,
          action: `<button class="b" data-a="md-continue">Continue</button>` };
      },
    };
  }

  // ---------- actions ----------
  async function act(a, d){
    const S = C.S;
    const v = S.md && S.md.viewer;
    switch (a){
      case 'md-watch2': { const q = S.md.queue[0]; const ok = openViewer(q.m, null, null, { from: MD.PERIODS.regulation.half }); if (!ok){ C.toast('Could not build the match view. Showing the result.'); S.md.current = S.md.queue.shift().m; C.go('matchresult'); } break; }   // (Stage S, S-d)
      case 'md-watch': { const q = S.md.queue[0]; const ok = openViewer(q.m); if (!ok){ C.toast('Could not build the match view. Showing the result.'); S.md.current = S.md.queue.shift().m; C.go('matchresult'); } break; }
      // Stage Q, Q-b5d: the text match, the whole match or the second half on its own (rules on, after the team talk)
      case 'md-text': case 'md-text2': { const q = S.md.queue[0]; const ok = openText(q.m, { second: a==='md-text2' }); if (!ok){ C.toast('Could not tell the match. Showing the result.'); S.md.current = S.md.queue.shift().m; C.go('matchresult'); } break; }
      case 'mt-play': { const t = S.md && S.md.text; if (t && t.playback && !t.done) t.playback.toggle(); break; }
      case 'mt-speed': { const t = S.md && S.md.text; if (t && t.playback && !t.done) t.playback.setSpeed(t.playback.state().speed===2? 1 : 2); break; }
      case 'mt-skip': { const t = S.md && S.md.text; if (t && t.playback && !t.done){ try { t.playback.skip(); } catch(err){ console.error('text match skip failed', err); act('md-fulltime', {}); } } break; }
      case 'md-instant': { S.md.current = S.md.queue.shift().m; if (C.Track) C.Track.send('match_instant', {}); C.go('matchresult'); break; }
      /*DEV<*/case 'md-measure': { MD.ui.measuring = true; C.toast('Measuring is on. Watch any match for a minute.'); break; }
      case 'md-measure-close': { const el = C.$('#md-meter'); if (el && el.parentNode) el.parentNode.removeChild(el); if (v && v.playback && !v.done) v.playback.play(); break; }/*>DEV*/
      case 'md-fkzoom': if (v && v.review && v.playback){ MD.iso.fkZoom = MD.iso.fkZoom===false? true : false; C.toast(MD.iso.fkZoom? 'Wider phone camera for long free kicks' : 'Normal phone camera'); }   // stage B2: the same kick again with the other phone camera (then as Watch it again)
      // falls through
      case 'md-review-again': if (v && v.review && v.playback){ v.done = false; const el = C.$('#act'); if (el) el.innerHTML = `<button class="b quiet" data-a="md-fulltime">Back to the list</button>`; v.playback.seek(v.review.a); MD.audio.start(); v.playback.play(); } break;
      case 'md-fulltime': { if (S.md && S.md.half){ closeViewer(); const back = S.md.half.onDone; S.md = null; back(); break; }   // (the first half, watched or told as text)   // (Stage S, S-d: the first half, watched at half-time: on to the team talk)
        if (S.md.preview){ closeViewer(); const pm = S.md.queue.shift().m, back = S.md.back || 'stylepreview'; S.md = null; if (back==='stylepreview') S.spLast = pm; C.go(back); break; }   // a preview friendly: back to its screen, nothing kept
        closeViewer(); S.md.current = S.md.queue.shift().m; C.go('matchresult'); break; }
      case 'md-continue': nextMatch(); break;
      case 'md-play': if (v && v.playback && !v.done) v.playback.toggle(); break;
      case 'md-speed': if (v && v.playback) v.playback.setSpeed(+d.s); break;
      case 'md-skip': if (v && v.playback && !v.done){ v.skipping = true; try { v.playback.skip(); } catch(err){ console.error('matchday skip failed', err); C.toast('The match could not be shown. Showing the result.'); v.skipping = false; act('md-fulltime', {}); break; } finally { v.skipping = false; } const b = C.$('#md-badge'); if (b) b.hidden = true; } break;
      case 'md-sound': { MD.audio.setEnabled(!MD.audio.enabled); const b = C.$('#md-sound'); if (b){ b.textContent = 'Sound: '+(MD.audio.enabled? 'on' : 'off'); b.setAttribute('aria-pressed', String(MD.audio.enabled)); } if (MD.audio.enabled && v && !v.done) MD.audio.start(); break; }
      case 'md-view': { const ids = VIEW_ORDER.filter(k=>MD.renderers[k] && shipped(k)).concat(Object.keys(MD.renderers).filter(k=>k!=='common' && !VIEW_ORDER.includes(k))); const cur = getView(); const next = ids[(ids.indexOf(cur)+1)%ids.length]; setView(next); mountRenderer(next); break; }
      case 'md-replays': case 'md-replays-off': { const on = a==='md-replays-off'? false : !replaysOn(); setReplays(on);
        for (const id of ['md-replays', 'md-replays-pre', 'md-replays-pm']){ const b = C.$('#' + id); if (b){ b.textContent = id==='md-replays-pm'? (on? 'On' : 'Off') : (id==='md-replays-pre'? 'Goal replays: ' : 'Replays: ') + (on? 'on' : 'off'); b.setAttribute('aria-pressed', String(on)); } }   // (md-replays-pm: the switch on the Pre-match screen, Stage Q, Q-b5c)
        if (!on && v && v.playback && v.playback.skipReplay) v.playback.skipReplay(); break; }   // (Stage D, D-c)
      case 'md-skip-replay': if (v && v.playback && v.playback.skipReplay) v.playback.skipReplay(); break;
      case 'md-names': { const on = !namesOn(); setNames(on); const b = C.$('#md-names'); if (b){ b.textContent = 'Names: '+(on? 'on' : 'off'); b.setAttribute('aria-pressed', String(on)); } if (v && v.renderer && v.renderer.redraw){ if (v.renderer.lastHud) v.renderer.lastHud.names = on; v.renderer.redraw(); } break; }
      case 'md-camera': { if (v && v.renderer && v.renderer.setCamera){ const modes = v.renderer.cameraModes || ['follow', 'whole']; const cur = v.renderer.getCamera(); const mode = v.renderer.setCamera(modes[(modes.indexOf(cur)+1) % modes.length]); const cb = C.$('#md-camera'); if (cb) labelCamera(cb, mode); } break; }
    }
  }
  function onKey(e){
    const S = C.S; if (S.screen!=='matchview' || !S.md || !S.md.viewer) return;
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    if (e.key===' '){ e.preventDefault(); act('md-play', {}); }
    else if (e.key==='s' || e.key==='S') act('md-skip', {});
    else if ((e.key==='Escape' || e.key==='r' || e.key==='R') && S.md.viewer.playback && S.md.viewer.playback.state().replay) act('md-skip-replay', {});   // (Stage D, D-c)
    else if (e.key==='1' || e.key==='2' || e.key==='4') act('md-speed', { s: e.key });
    // review keys (keyboards only): , and . step 15 s; g, c, k, h, w jump to a few seconds before the next goal, card, save, header or volley, woodwork
    else if (e.key===',' || e.key==='.'){ const v = S.md.viewer; const st = v.playback.state(); v.playback.seek(Math.max(0, st.matchSecond + (e.key===','? -15 : 15))); }
    else if ('gckhw'.indexOf(e.key) >= 0 && S.md.viewer.pres){ const v = S.md.viewer; const st = v.playback.state(); const now = st.matchSecond + 1;
      const want = e.key==='g'? x => x.type===EV.GOAL : e.key==='c'? x => x.type===EV.CARD : e.key==='k'? x => x.type===EV.SHOT_SAVED : e.key==='w'? x => x.type===EV.SHOT_POST : x => (x.technique==='header' || x.technique==='volley') && (x.type===EV.SHOT_SAVED || x.type===EV.SHOT_WIDE || x.type===EV.GOAL || x.type===EV.SHOT_POST || x.type===EV.SHOT_BLOCKED || x.type===EV.CLEARANCE);
      const next = v.pres.events.find(x => x.matchSecond > now + 3 && want(x)); if (next) v.playback.seek(Math.max(0, next.matchSecond - 5)); }
  }

  function install(ctx){
    C = ctx;
    Object.assign(C.SCREENS, screens());
    root.document.addEventListener('keydown', onKey);
  }

  // A friendly for the style preview of development builds: one match, played in a copy of the game (stateOf), watched and then
  // forgotten. It is not part of any week: no result, table, injury, card or fitness reaches the game being played.
  function previewMatch(stateOf, m, review){ const S = C.S; if (S.md && S.md.viewer) closeViewer(); S.md = { round: [], ri: 0, queue: [{ m }], passing: false, viewer: null, current: null, preview: true, back: review? review.back : null }; const v = openViewer(m, stateOf, review); if (v && review && !v.review){ closeViewer(); S.md = null; return null; } return v; }
  // Stage S, S-d: a half of a match under way, watched before the half-time team talk; onDone goes on from it
  function watchHalf(pres, label, onDone){ const S = C.S; S.md = { round: [], ri: 0, queue: [], passing: false, viewer: null, current: null, half: { onDone }, label };
    const v = openViewer(null, null, null, { pres }); if (!v){ S.md = null; C.toast('Could not build the match view.'); onDone(); } }
  // Stage Q, Q-b5d: a first half under way told as text before the half-time team talk; onDone goes on from it
  function textHalf(pres, label, onDone){ const S = C.S; S.md = { round: [], ri: 0, queue: [], passing: false, viewer: null, current: null, half: { onDone }, label };
    const t = openText(null, { pres, label }); if (!t){ S.md = null; C.toast('Could not tell the first half.'); onDone(); } }
  const halfKey = m => m.home.id + '-' + m.away.id;
  MD.ui = { prepareAhead, install, startWeek, afterPass, act, closeViewer, mountRenderer, getView, compLabel, matchesFor, previewMatch, watchHalf, textHalf, halfKey };
})(typeof window!=='undefined'? window : globalThis);
