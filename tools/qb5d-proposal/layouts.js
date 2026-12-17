'use strict';
// Stage Q, Q-b5d (UI14): THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. Draws the PROPOSED text match, and the
// proposed choices that lead to it, into the page of the real game for a picture: the game's own styles and screens, with the
// proposal in the place of a screen or of its buttons. Every line of the text match is the watched match's own (text.js, loaded
// before this file, reads them from Matchday.capture and Matchday.withTimeline), and the moment pictured is placed by text.js's
// proposed timing. Nothing is saved by drawing it. Every class of the proposal begins q5d- so that none of the game's own styles
// is disturbed.
(function(){
  const A = () => window.__sm91, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const CSS = `
  .q5d{padding-top:4px}
  .q5d-board{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 14px 12px;margin:0 0 12px}
  .q5d-comp{display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;color:var(--sky);margin:0 0 8px}
  .q5d-comp small{font-size:12px;font-weight:400;letter-spacing:0;text-transform:none;color:var(--tx2)}
  .q5d-sc{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px}
  .q5d-sc .t{font-size:17px;font-weight:800;color:var(--tx);line-height:1.2;overflow-wrap:anywhere}.q5d-sc .t.a{text-align:right}.q5d-sc .t.us{color:var(--amber)}
  .q5d-sc .s{font-size:34px;font-weight:800;color:var(--tx);font-variant-numeric:tabular-nums;letter-spacing:1px;white-space:nowrap}
  .q5d-ck{display:flex;justify-content:space-between;align-items:baseline;margin:10px 0 6px;font-size:14px;color:var(--tx2)}
  .q5d-ck b{font-size:22px;color:var(--tx);font-variant-numeric:tabular-nums;font-weight:800;margin-right:8px}
  .q5d-bar{height:6px;border-radius:3px;background:var(--panel2);position:relative;overflow:visible}
  .q5d-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--sky)}
  .q5d-bar>u{position:absolute;top:-3px;width:4px;height:12px;border-radius:2px;background:var(--amber);text-decoration:none}.q5d-bar>u.them{background:var(--tx2)}
  .q5d-bar>s{position:absolute;top:-2px;width:2px;height:10px;background:var(--line);text-decoration:none}
  .q5d-so{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;margin:10px 0 0;font-size:14px;color:var(--tx2)}
  .q5d-so .m{font-weight:800;color:var(--tx);white-space:nowrap}.q5d-so .r{letter-spacing:3px;font-size:15px}.q5d-so .r.a{text-align:right}.q5d-so .g{color:var(--amber)}.q5d-so .x{color:var(--warn)}.q5d-so .o{color:var(--mut)}
  .q5d-feed{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 14px 4px;margin:0 0 12px}
  .q5d-fh{font-size:12px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--sky);margin:0 0 6px;display:flex;justify-content:space-between}
  .q5d-fh small{font-weight:400;letter-spacing:0;text-transform:none;color:var(--mut);font-size:12px}
  .q5d-l{display:grid;grid-template-columns:2.6em minmax(0,1fr);gap:8px;padding:8px 0;border-top:1px solid var(--line2);font-size:14.5px;line-height:1.38;color:var(--tx)}
  .q5d-l:first-of-type{border-top:0}
  .q5d-l .mn{color:var(--mut);font-variant-numeric:tabular-nums;font-size:13.5px;padding-top:1px}
  .q5d-l.dim{color:var(--tx2)}.q5d-l.dim .mn{color:var(--mut)}
  .q5d-l.goal{background:linear-gradient(90deg,rgba(255,176,32,.16),rgba(255,176,32,0) 70%);margin:0 -14px;padding:9px 14px;border-top-color:transparent}
  .q5d-l.goal .tx b{color:var(--amber);letter-spacing:.5px}.q5d-l.goal.them .tx b{color:var(--tx)}
  .q5d-l.goal .sc{display:inline-block;margin-left:6px;padding:0 7px;border-radius:6px;background:var(--panel2);font-weight:800;font-variant-numeric:tabular-nums;color:var(--tx)}
  .q5d-l .q5d-cd{display:inline-block;width:10px;height:13px;border-radius:2px;margin-right:7px;vertical-align:-1px}.q5d-l .q5d-cd.y{background:#F4C430}.q5d-l .q5d-cd.r{background:#E0453A}
  .q5d-l .tag{font-size:12px;font-weight:800;letter-spacing:1px;margin-right:6px}.q5d-l .tag.no{color:var(--warn)}
  .q5d-l.ws{display:block;text-align:center;font-size:13px;font-weight:700;letter-spacing:.6px;color:var(--tx2);text-transform:uppercase;padding:9px 0}
  .q5d-l.now{font-size:16px}.q5d-l.now.goal{font-size:16.5px}
  .q5d-act{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:8px}.q5d-act .b{margin:0;min-height:48px}
  .q5d-pause{grid-column:1 / -1;text-align:center;font-size:12.5px;color:var(--tx2);margin:0 0 2px}
  .q5d-go3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 8px}.q5d-go4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 8px}
  .q5d-go3 .b,.q5d-go4 .b{margin:0;min-height:54px;padding:6px 6px;line-height:1.15}.q5d-go3 .b small,.q5d-go4 .b small{display:block;font-size:12px;font-weight:600;opacity:.85}
  .q5d-new{outline:2px dashed var(--sky);outline-offset:3px}
  .q5d-note{font-size:12.5px;color:var(--mut);margin:0 2px 10px;line-height:1.4}
  `;
  const style = () => { if (document.getElementById('q5d-css')) return; const s = document.createElement('style'); s.id = 'q5d-css'; s.textContent = CSS; document.head.appendChild(s); };
  const T = () => window.QB5DT;
  // the week played in the page as the screens would play it, and the manager's match in it, with what the text match is made from
  function playWeek(){ const a = A(), E = a.E, st = a.S.state; const wk = st.week, res = E.advanceWeek(st); a.S.results = { results: res, userMatch: null, week: wk };
    const mine = res.filter(m => m.home.id === st.userClub || m.away.id === st.userClub).sort((x, y) => (x.euro? 1 : 0) - (y.euro? 1 : 0));
    return { week: wk, matches: mine.map(m => ({ m, pres: window.Matchday.withTimeline(window.Matchday.capture(st, m, st.lastWeekInfo)) })) }; }
  function label(m, week){ const a = A(), E = a.E; if (m.euro) return `${E.CFG.EURO? '' : ''}${(window.Matchday.ui.compLabel(m, week))}`; return window.Matchday.ui.compLabel(m, week); }
  // ---- the text match at real second `at` (Infinity: at the end) ----
  function textMatch(o){ style(); const a = A(), st = a.S.state, x = o.x, p = x.pres, m = x.m, L = T().linesOf(p), tm = T().timing(p, L);
    const at = o.at === Infinity? tm.total + 1 : o.at, shown = L.map((l, i) => ({ l, real: tm.at[i] })).filter(q => q.real <= at + 1e-6);
    const last = shown[shown.length - 1], H = p.teams.home, us = H.clubId === st.userClub? 'H' : 'A';
    const half = !!(p.subs && p.subs.range && p.subs.range[1]), end = half? p.subs.range[1] : p.official.extra? 7200 : 5400;
    // the clock: the minute reached at this real second (between lines it runs at the steady rate; while a line pauses it stands)
    let sec = 0; if (last){ sec = last.l.so || last.l.kind === 'soresult'? end : last.l.t; const extra = at - last.real - ((T().TIMING.pause[last.l.kind] || [0])[0]); if (extra > 0 && !last.l.so) sec = Math.min(end, sec + extra/tm.rate*60); }
    const goals = p.events.filter(e => e.type === 'GOAL' && !e.so && e.provenance === 'official' && (e.confirmAt || e.matchSecond) <= sec + 1e-6);
    const sh = goals.filter(e => e.teamId === H.id).length, sa = goals.length - sh;
    const ended = at >= tm.total - tm.hold - 1e-6 || o.at === Infinity, so = shown.filter(q => q.l.so);
    const phase = ended? (half? 'Half-time' : 'Full time') : so.length || (last && last.l.kind === 'whistle' && /^Penalties|shoot-out/i.test(last.l.text))? 'Penalties' : sec >= 7200? 'Extra time' : sec >= 5400? 'Extra time' : sec >= 2700? 'Second half' : 'First half';
    const minute = Math.min(sec >= 5400? 120 : 90, Math.floor(sec/60) + (sec > 0? 1 : 0));
    const pct = Math.min(100, sec/end*100);
    const marks = p.events.filter(e => e.type === 'GOAL' && !e.so && e.provenance === 'official' && (e.confirmAt || e.matchSecond) <= sec + 1e-6).map(e => `<u class="${(e.teamId === H.id) === (us === 'H')? '' : 'them'}" style="left:calc(${(e.confirmAt || e.matchSecond)/end*100}% - 2px)"></u>`).join('');
    const ticks = (half? [] : [2700/end*100]).concat(end > 5400? [5400/end*100] : []).map(v => `<s style="left:${v}%"></s>`).join('');
    // the shoot-out's tally, kick by kick (as the watched match draws it)
    let soRow = ''; if (so.length){ const mark = q => q.l.scored? '<span class="g">●</span>' : '<span class="x">✕</span>'; const sideOf = q => q.l.side; const row = s => { const mine = so.filter(q => sideOf(q) === s).slice(0, 5).map(mark); for (let i = mine.length; i < 5; i++) mine.push('<span class="o">○</span>'); return mine.join(''); }; const sc = (so[so.length - 1].l.text.match(/Penalties (\d+)-(\d+)/) || [0, 0, 0]);
      soRow = `<div class="q5d-so"><span class="r">${row('H')}</span><span class="m">Penalties ${sc[1]} - ${sc[2]}</span><span class="r a">${row('A')}</span></div>`; }
    const comp = o.comp || window.Matchday.ui.compLabel(m, a.S.results.week);
    const board = `<div class="q5d-board"><div class="q5d-comp"><span>Text match</span><small>${esc(comp)}${half? '. First half' : ''}</small></div>
      <div class="q5d-sc"><span class="t ${us === 'H'? 'us' : ''}">${esc(H.name)}</span><span class="s" aria-live="polite">${sh} - ${sa}</span><span class="t a ${us === 'A'? 'us' : ''}">${esc(p.teams.away.name)}</span></div>
      <div class="q5d-ck"><span><b>${ended? (half? '45' : p.official.extra? '120' : '90') : minute}'</b>${phase}</span><span>${ended? '' : last && T().TIMING.pause[last.l.kind] && T().TIMING.pause[last.l.kind][0] >= 1.4 && at - last.real < T().TIMING.pause[last.l.kind][0]? 'Paused for the moment' : ''}</span></div>
      <div class="q5d-bar" aria-hidden="true"><i style="width:${pct}%"></i>${ticks}${marks}</div>${soRow}</div>`;
    // the lines, newest first
    const lineHtml = (q, i) => { const l = q.l, mine = l.side? l.side === us : false, mn = l.min? `${l.min}'` : '';
      if (l.kind === 'whistle' || l.kind === 'kickoff') return `<div class="q5d-l ws">${esc(l.text)}</div>`;
      let tx = esc(l.text);
      if (l.kind === 'goal'){ tx = `<b>GOAL!</b> ${tx}<span class="sc">${l.score[0]}-${l.score[1]}</span>`; }
      else if (l.kind === 'red') tx = `<span class="q5d-cd r"></span>${tx}`; else if (l.kind === 'booking') tx = `<span class="q5d-cd y"></span>${tx}`;
      else if (l.kind === 'nogoal') tx = `<span class="tag no">NO GOAL</span>${tx}`;
      const cls = ['q5d-l', l.kind === 'goal'? 'goal' + (mine? '' : ' them') : '', l.kind === 'offside' || l.kind === 'chance' && !l.big? 'dim' : '', i === 0 && !ended? 'now' : ''].join(' ');
      return `<div class="${cls}"><span class="mn">${mn}</span><span class="tx">${tx}</span></div>`; };
    const list = shown.slice().reverse(), many = o.maxLines && list.length > o.maxLines;
    const feed = `<div class="q5d-feed"><div class="q5d-fh"><span>Commentary</span><small>Newest first</small></div>${(many? list.slice(0, o.maxLines) : list).map(lineHtml).join('')}${many? `<div class="q5d-l ws">${list.length - o.maxLines} earlier ${list.length - o.maxLines === 1? 'line' : 'lines'} below</div>` : ''}</div>`;
    document.getElementById('main').innerHTML = `<div class="q5d">${board}${feed}</div>`;
    const act = document.getElementById('act'); act.style.display = '';
    act.innerHTML = ended? `<button class="b" type="button">${half? 'Half-time team talk' : 'Full time'}</button>`
      : `<div class="q5d-act"><button class="b quiet" type="button">Pause</button><button class="b quiet" type="button">2x</button><button class="b" type="button">Skip to result</button></div>`;
    return { lines: L.length, shown: shown.length, total: Math.round(tm.total*10)/10, at: Math.round(at*10)/10, minute, score: sh + '-' + sa, phase }; }
  // ---- the bar at the foot of the real Pre-match screen, with the text match in its middle place ----
  function prematchFoot(o){ style(); o = o || {}; const go = document.querySelector('#act .pm-go'); if (!go) return { error: 'no Pre-match bar' };
    // the game's own buttons, as built; the text match's is a copy of the game's second button with its own words, so that it is drawn
    // exactly as the others are
    const clone = (from, top, under) => { const b = from.cloneNode(true); b.removeAttribute('data-a'); b.classList.add('q5d-new'); const sp = b.querySelector('span'), sm = b.querySelector('small'); if (sp) sp.textContent = top; if (sm) sm.textContent = under; return b; };
    if (o.rules){ const skip = go.querySelector('[data-a="pm-htskip"]'); if (!skip) return { error: 'no first-half choices' }; const t = clone(skip, 'Text', 'the first half'); go.querySelector('[data-a="pm-htwatch"]').after(t); go.className = 'pm-go n2'; }
    else { const inst = go.querySelector('[data-a="pm-instant"]'); if (!inst) return { error: 'no Instant result' }; const t = clone(inst, 'Text', 'match'); inst.before(t); go.className = 'pm-go n3'; }
    // the line under Your team, with the durations measured (the wording follows the measurement)
    const note = document.querySelector('#main .pm-note[data-k="watching"], #main .pm-note[data-k="first-half"]');
    if (note) note.textContent = o.rules? 'Watching the first half takes about a minute; the text first half about 20 seconds. Skip to half-time at any time. Keep the team makes no changes: the match plays on, to follow on matchday.'
      : 'Watching takes about two minutes, a little less with goal replays off; the text match about 50 seconds. Skip to the result at any time.';
    return { ok: true, buttons: go.querySelectorAll('.b').length }; }
  // ---- the real Matchday screen (a second match in the week, and every hot-seat match), with the text match among its choices ----
  function matchpickText(o){ style(); o = o || {}; const main = document.getElementById('main'); const w = main.querySelector('[data-a="md-watch"]'), w2 = main.querySelector('[data-a="md-watch2"]');
    const watchNote = main.querySelector('[data-a="md-watch"] .dim'); if (watchNote && !w2) watchNote.textContent = 'About two minutes. Skip to the result at any time.';
    const t = document.createElement('button'); t.className = 'b q5d-new'; t.type = 'button';
    t.innerHTML = w2? 'Text match: the second half<br><span class="dim">About 25 seconds, from the restart, with the changes made at half-time.</span>' : 'Text match<br><span class="dim">About 50 seconds. Skip to the result at any time.</span>';
    if (w2) w2.after(t); else if (w) w.after(t); return { ok: !!(w || w2) }; }
  window.QB5DL = { playWeek, textMatch, prematchFoot, matchpickText };
})();
