'use strict';
// Stage Q, Q-b5c: THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. Draws the PROPOSED pre-match screen into the page of
// the real game, for a picture: the game's own header, menu and styles, with the proposed screen in the place of a screen. Every
// figure and every line of the scout's report is the game's own, read through model.js (which is loaded before this file) and
// Engine.scoutReport. Nothing is played, written or saved by drawing it. Every class of the proposal begins q5c- so that none of
// the game's own styles is disturbed (the lesson of the Q-b5b proposal).
(function(){
  const A = () => window.__sm91, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ord = n => { const s = n%100 >= 11 && n%100 <= 13? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n%10] || 'th'); return n + s; };
  const GRADE = ['Useless', 'Average', 'Good', 'Excellent'];
  // the game's own words for a plan (ui.html, PLAN and REPUTE), copied here for the picture
  const PLAN = [{ k: 'm', name: 'Mentality', opts: ['Defensive', 'Balanced', 'Attacking'], word: ['Defensive', '', 'Attacking'] }, { k: 'p', name: 'Passing', opts: ['Short', 'Mixed', 'Direct'], word: ['Short passing', '', 'Direct passing'] },
    { k: 'r', name: 'Pressing', opts: ['Low', 'Normal', 'High'], word: ['Low press', '', 'High press'] }, { k: 's', name: 'Shooting', opts: ['Work it in', 'Balanced', 'On sight'], word: ['Work it in', '', 'Shoot on sight'] }];
  const REPUTE = { p: ['keeping the ball', '', 'playing it long'], r: ['sitting deep', '', 'pressing high'], s: ['patience in front of goal', '', 'shooting on sight'] };
  const planWords = t => { const w = PLAN.map(c => c.word[t[c.k] + 1]).filter(Boolean); return w.length? w.join(', ') : 'Default plan'; };
  const moverWords = t => PLAN.filter(c => c.k === 'm' || c.k === 'r').map(c => c.word[t[c.k] + 1]).filter(Boolean).join(', ');   // mentality and pressing move the lines; passing and shooting do not
  const CSS = `
  .q5c h1.pg{margin-bottom:6px}
  .q5c-sub{margin:0 2px 10px;color:var(--tx2);font-size:14px;line-height:1.4}.q5c-sub b{color:var(--tx);font-weight:700}
  .q5c section.card{padding:12px 14px 12px;margin:0 0 12px}
  .q5c-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 10px}
  .q5c-h span{font-size:12px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--sky)}
  .q5c-h small{font-size:12.5px;color:var(--tx2);font-weight:400;white-space:nowrap}.q5c-h small b{color:var(--amber)}
  .q5c-leg{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin:0 0 10px;font-size:15px;font-weight:700;line-height:1.25}
  .q5c-leg>span{display:flex;align-items:flex-start;gap:8px;min-width:0}.q5c-leg i{flex:none;width:12px;height:12px;border-radius:3px;margin-top:3px}
  .q5c-leg em{font-style:normal;display:block;min-width:0;overflow-wrap:anywhere}.q5c-leg small{display:block;font-size:12.5px;font-weight:400;color:var(--mut)}
  .q5c-me{background:var(--amber)}.q5c-op{background:var(--sky)}
  .q5c-row{display:grid;grid-template-columns:4.9em minmax(0,1fr) 2.1em;column-gap:10px;row-gap:4px;align-items:center;padding:7px 0;border-top:1px solid var(--line2)}
  .q5c-row>.q5c-l{grid-row:1 / span 2;color:var(--tx);font-size:14.5px;font-weight:600}
  .q5c-t{height:11px;border-radius:3px;background:var(--panel2);overflow:hidden}.q5c-t>i{display:block;height:100%;border-radius:3px}
  .q5c-t.none{background:none;border:1px dashed var(--line)}
  .q5c-n{font-size:15px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;line-height:1}.q5c-n.me{color:var(--amber)}.q5c-n.op{color:var(--sky)}.q5c-n.no{color:var(--mut);font-weight:400}
  .q5c-row.all{border-top:0;padding-top:2px}
  .q5c-note{margin:8px 0 0;font-size:12.5px;line-height:1.4;color:var(--mut)}.q5c-note+.q5c-note{margin-top:5px}.q5c-note b{color:var(--tx2);font-weight:600}
  .q5c-plan{margin:9px 0 0;padding:8px 10px;border-radius:8px;background:var(--panel2);font-size:13.5px;line-height:1.4;color:var(--tx2)}.q5c-plan b{color:var(--amber);font-weight:700}
  .q5c-miss{margin:9px 0 0;padding:8px 10px;border-radius:8px;border:1px dashed var(--line);font-size:13px;line-height:1.4;color:var(--tx2)}
  .q5c-r{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:10px;padding:7px 0;border-top:1px solid var(--line2);font-size:14.5px;line-height:1.35}
  .q5c-h+.q5c-r{border-top:0;padding-top:0}.q5c-r>span:first-child{color:var(--tx2);font-size:13.5px}.q5c-r>span:last-child{min-width:0;overflow-wrap:anywhere}
  .q5c-r small{display:block;color:var(--mut);font-size:12.5px}.q5c-r .dim{color:var(--mut)}
  .q5c-more{display:inline-block;width:auto;margin:8px 0 0;padding:8px 14px;border-radius:9px;border:1px solid var(--amber);background:none;color:var(--amber);font-weight:700;font-size:14px;min-height:44px}
  .q5c-kv{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line2);font-size:14.5px;align-items:baseline}
  .q5c-h+.q5c-kv{border-top:0;padding-top:0}.q5c-kv>span:first-child{color:var(--tx);font-weight:600;flex:none}.q5c-kv>span:last-child{color:var(--tx2);text-align:right;min-width:0;overflow-wrap:anywhere}
  .q5c-kv .warn{color:var(--warn)}
  .q5c-tog{display:inline-block;padding:5px 12px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--tx);font-weight:700;font-size:13.5px}
  .q5c-also{margin:16px 2px 8px;font-size:12px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:var(--tx2)}
  /* the bar at the foot: the ways of following the match in one row, Back to club beneath */
  .q5c-act{display:block}
  .q5c-cap{margin:0 2px 7px;font-size:12.5px;color:var(--tx2);text-align:center;line-height:1.3}
  .q5c-go{display:grid;gap:8px;margin:0 0 8px}.q5c-go.n3{grid-template-columns:repeat(3,1fr)}.q5c-go.n2{grid-template-columns:repeat(2,1fr)}.q5c-go.n1{grid-template-columns:1fr}
  body.pd:not(.md-wide) .action .q5c-go .b{min-height:54px;font-size:15px;line-height:1.15;padding:6px 6px;border-radius:11px;flex-direction:column;gap:1px;text-align:center}
  body.pd .action .q5c-go .b small{display:block;font-size:11.5px;font-weight:600;opacity:.8}
  body.pd .action .q5c-go .b.q5c-b2,body.pd .action .q5c-go .b.q5c-b2:hover{background:var(--panel2);border:1px solid var(--line);color:var(--tx);box-shadow:none}
  body.pd .action .q5c-go .b.q5c-soon,body.pd .action .q5c-go .b.q5c-soon:hover{background:none;border:1px dashed var(--line);color:var(--mut);box-shadow:none}
  body.pd:not(.md-wide) .action .b.q5c-back,body.pd .action .b.q5c-back:hover{min-height:44px;font-size:15.5px;background:none;border:1px solid var(--line);color:var(--tx);box-shadow:none}
  `;
  function style(){ if (document.getElementById('q5c-css')) return; const s = document.createElement('style'); s.id = 'q5c-css'; s.textContent = CSS; document.head.appendChild(s); }
  const SCALE = 100, w = v => Math.max(0, Math.min(100, v/SCALE*100)).toFixed(1) + '%', r = Math.round;

  // one fixture's comparison and the scout's notes on it
  function block(E, st, m, o){
    const u = st.clubs[st.userClub], R = m.R, O = m.O, g = R? R.grade : 0, human = !!(R && R.human), same = O.div === u.div && O.div >= 1 && st.week > 1;
    const mine = o.withPlan && m.played? m.played : m.mine;   // (o.withPlan: the alternative shown to John, the amber bars as the plan leaves them)
    const row = (k, label) => { const a = mine[k], b = m.theirs && m.theirs[k] !== undefined? m.theirs[k] : null;
      return `<div class="q5c-row ${k}" data-k="${k}"><span class="q5c-l">${label}</span><div class="q5c-t"><i class="q5c-me" style="width:${w(a)}"></i></div><span class="q5c-n me">${r(a)}</span>` +
        (b === null? `<div class="q5c-t none"></div><span class="q5c-n no">&ndash;</span>` : `<div class="q5c-t"><i class="q5c-op" style="width:${w(b)}"></i></div><span class="q5c-n op">${r(b)}</span>`) + `</div>`; };
    const place = c => E.tableFor(st, c.div).findIndex(x => x.id === c.id) + 1;
    const pos = c => same? `<small>${ord(place(c))} in Division ${c.div}</small>` : c.div >= 1? `<small>Division ${c.div}</small>` : `<small>Plays abroad</small>`;
    const mgr = human? E.managerOf(st, O.id) : null;
    const missing = human? `<p class="q5c-miss">${esc(O.name)} have a manager of their own. His team, his tactics and how his eleven compares with yours are never reported, whatever your scout's grade.</p>`
      : g === 0? `<p class="q5c-miss">No strength figures for ${esc(O.name)}: they depend on your scout's grade (yours is Useless).</p>`
      : g === 1? `<p class="q5c-miss">${esc(O.name)}'s defence, midfield and attack are not shown: they depend on your scout's grade (yours is Average).</p>` : '';
    const mineWords = m.euro? 'your European eleven as picked now' : 'the eleven you have picked now';
    const planNote = !m.played || o.noPlan? '' : o.withPlan? (m.moved? `<p class="q5c-plan">Your bars include your match plan (<b>${moverWords(m.plan)}</b>). The eleven itself: defence ${r(m.mine.def)}, midfield ${r(m.mine.mid)}, attack ${r(m.mine.att)}.</p>` : '')
      : m.moved? `<p class="q5c-plan">With <b>${moverWords(m.plan)}</b> in your match plan, your lines play at defence <b>${r(m.played.def)}</b>, midfield <b>${r(m.played.mid)}</b>, attack <b>${r(m.played.att)}</b> in the match.</p>` : '';
    const cmp = `<section class="card q5c-cmp" data-grade="${g}" data-human="${human? 1 : 0}"><div class="q5c-h"><span>Team comparison</span><small>Your scout: <b>${GRADE[g]}</b></small></div>
      <div class="q5c-leg"><span><i class="q5c-me"></i><em>${esc(u.name)}${pos(u)}</em></span><span><i class="q5c-op"></i><em>${esc(O.name)}${pos(O)}</em></span></div>
      ${row('all', 'Overall')}${row('def', 'Defence')}${row('mid', 'Midfield')}${row('att', 'Attack')}${missing}${planNote}
      <p class="q5c-note">Yours: ${mineWords}, in <b>${m.form}</b>${m.picked < 11? `, <b>${m.picked} men</b>` : ''}.${m.theirs? ` Theirs: the eleven they would field today.` : ''} Every bar is on one scale, 0 to 100.</p></section>`;
    // ---- the scout's notes: what the grade allows of the existing report, and no more ----
    const pname = id => { const p = st.players[id]; return p? `${esc(p.name)} <span class="dim">${p.pos}</span>` : '<span class="dim">a player since gone</span>'; };
    const rows = [], rr = (k, label, value) => rows.push(`<div class="q5c-r" data-k="${k}"><span>${label}</span><span>${value}</span></div>`);
    if (R){
      if (human) rr('known', 'Known for', `Managed by ${esc(mgr? mgr.managerName : 'another manager')}<small>No telling how they will play</small>`);
      else if (!R.style) rr('known', 'Known for', R.known? REPUTE[R.known.k][R.known.v + 1].replace(/^./, x => x.toUpperCase()) : 'No one way of playing');
      if (R.missing) rr('missing', 'Missing', R.missing.length? R.missing.map(x => `${pname(x.id)} <small>${x.why === 'injured'? `Injured, ${x.weeks} ${x.weeks === 1? 'week' : 'weeks'}` : `Suspended, ${x.weeks} ${x.weeks === 1? 'match' : 'matches'}`}</small>`).join('') : `Nobody<small>Their strongest eleven is fit and free to play.</small>`);
      if (R.style) rr('style', 'Their style', PLAN.filter(c => c.k !== 'm').map(c => `${c.name}: <b>${c.opts[R.style[c.k] + 1]}</b>`).join('<br>'));
      if (R.passing) rr('passing', 'Against you', `${PLAN[1].opts[R.passing.v + 1]} passing<small>${!R.passing.answer? 'Their usual way.' : R.passing.v < 0? 'They have more men in midfield than your formation, and will keep the ball.' : 'Your formation has more men in midfield than theirs, and they will go over the top.'}</small>`);
      if (R.mentality !== undefined) rr('mentality', 'Mentality', `${PLAN[0].opts[R.mentality + 1]}<small>${R.mentality > 0? 'They will come at you.' : R.mentality < 0? 'They will sit back.' : 'No lean either way.'}</small>`);
      else if (R.later && !human && R.style && g >= 3) rr('later', 'On the day', `Not forecast<small>This tie is played after your other match this week.</small>`);
      if (R.form) rr('form', 'In form', R.form.length? R.form.map(x => `${pname(x.id)} <small>Average rating ${x.avg.toFixed(1)} over his last ${x.n}</small>`).join('') : `Nobody yet<small>No player of theirs has three rated matches this season.</small>`);
    }
    const notes = `<section class="card q5c-int"><div class="q5c-h"><span>From your scout</span></div>${rows.join('')}<button class="q5c-more" type="button">Full scout report</button></section>`;
    return cmp + notes;
  }

  // o: { mode: 'single' | 'hot' | 'rules', text: true to show the text match's place, withPlan, replays }
  function show(o){ o = o || {}; style(); const a = A(), E = a.E, st = a.S.state, u = st.clubs[st.userClub]; a.S.oppo = null; a.go('home');
    const main = document.getElementById('main'), act = document.getElementById('act'); document.querySelectorAll('#nav button.on').forEach(b => b.classList.remove('on'));
    const m = window.QB5C.model(E, st), me = E.scoutEuroFixture(st)? window.QB5C.model(E, st, { euro: true }) : null; if (!m) return 'no match this week';
    const fx = m.fx, where = fx.neutral? 'On neutral ground against' : fx.home? 'At home to' : 'Away to';
    const comp = fx.type === 'cup'? `${E.CFG.CUPS[fx.cup].name}, ${E.CUP_ROUND_NAMES[fx.round].toLowerCase()}` : `League, Division ${u.div}`;
    const many = E.activeManagers(st).length > 1, mgrName = st.managerName;
    let also = '';
    if (me){ const f = me.fx, c = E.CFG.EURO.comps[f.comp]; also = `<p class="q5c-also">Also this week</p><p class="q5c-sub">${esc(c.name)}${f.final? ' final' : `, ${E.euroRoundName(f.comp, f.round).toLowerCase()}, ${f.leg === 1? 'first' : 'second'} leg`}. ${f.neutral? 'On neutral ground against' : f.home? 'At home to' : 'Away to'} <b>${esc(me.O.name)}</b>. Played after the match above.</p>` + block(E, st, me, o); }
    // ---- your team: what Home shows today, carried onto this screen ----
    const cnt = ids => (ids || []).filter(id => st.players[id] && st.players[id].club === u.id && st.players[id].injury === 0).length, lg = cnt(st.userSel);
    const eu = cnt(st.euroSel), sel = (lg >= 11? `${u.formation}, XI set` : lg > 0? `${lg} picked, rest auto` : `auto pick (${u.formation})`) + (me? `; Europe: ${eu >= 11? 'XI set' : eu > 0? eu + ' picked' : 'same as league'}` : '');
    const kv = (k, v, cls) => `<div class="q5c-kv"><span>${k}</span><span${cls? ` class="${cls}"` : ''}>${v}</span></div>`;
    let team = kv('Selected', sel) + kv('Match plan', planWords(m.plan));
    if (m.picked < 11) team += kv('Short', `Only ${m.picked} fit players: you will play ${11 - m.picked === 1? 'a man' : (11 - m.picked) + ' men'} short`, 'warn');
    if (o.mode === 'rules' && E.subsOn(st)){ const sp = u.subsPlan || { bench: [], planned: [] }, b = E.subsBenchFor(st, u, m.xi, sp.bench && sp.bench.length? sp.bench : null);
      const stand = (b.fill || []).map(f => `${esc(f.p.name)} stands in for ${esc(f.forName)} (${f.why})`).concat((b.out || []).filter(x => !(b.fill || []).some(f => f.for === x.id)).map(x => `${esc(x.name)} is ${x.why}, and nobody fit is left to stand in`));
      team += kv('Substitutes', b.list.map(p => esc(p.name)).join(', ') + (b.auto? ' <span style="color:var(--mut)">(your assistant\'s choice)</span>' : '') + (stand.length && !b.auto? `<br><span class="warn">${stand.join('; ')}</span>` : ''));
      team += kv('Planned changes', (sp.planned || []).length? `${sp.planned.length} planned` : 'None planned'); }
    if (!many && o.mode !== 'rules') team += kv('Goal replays', `<span class="q5c-tog">${o.replays === false? 'Off' : 'On'}</span>`);
    main.dataset.s = 'prematch';
    main.innerHTML = `<div class="q5c"><h1 class="pg">Pre-match</h1><p class="q5c-sub">${comp}. ${where} <b>${esc(m.O.name)}</b>.</p>${block(E, st, m, o)}${also}
      <section class="card q5c-team"><div class="q5c-h"><span>Your team</span></div>${team}</section>${many? `<p class="q5c-note" style="margin:0 2px 12px">You choose how to follow your match when the phone comes back to you, as now.</p>` : ''}</div>`;
    // ---- the bar at the foot ----
    const play = `<svg class="ic fill" viewBox="0 0 24 24" aria-hidden="true" style="width:1em;height:1em;vertical-align:-.12em;margin-right:5px"><path d="M7 4.5v15l12-7.5z"/></svg>`;
    let go, cap;
    if (many){ cap = `Nothing is played until every manager is ready.`; go = `<div class="q5c-go n1"><button class="b" type="button">Ready for kick-off</button></div>`; }
    else if (o.mode === 'rules'){ cap = 'Nothing has been played yet.'; go = `<div class="q5c-go n3"><button class="b" type="button"><span>${play}Watch</span><small>the first half</small></button><button class="b q5c-b2" type="button"><span>Straight to</span><small>the team talk</small></button><button class="b q5c-b2" type="button"><span>Keep</span><small>the team</small></button></div>`; }
    else { cap = 'Nothing has been played yet.'; go = `<div class="q5c-go ${o.text === false? 'n2' : 'n3'}"><button class="b" type="button"><span>${play}Watch</span><small>the match</small></button>${o.text === false? '' : `<button class="b ${o.text === 'soon'? 'q5c-soon' : 'q5c-b2'}" type="button"><span>Text</span><small>${o.text === 'soon'? 'at Q-b5d' : 'match'}</small></button>`}<button class="b q5c-b2" type="button"><span>Instant</span><small>result</small></button></div>`; }
    act.style.display = ''; act.innerHTML = `<div class="q5c-act"><p class="q5c-cap">${cap}</p>${go}<button class="b q5c-back" type="button">&lsaquo;&nbsp; Back to club</button></div>`;
    return { opp: m.O.name, grade: m.R? m.R.grade : null, mine: m.mine, theirs: m.theirs, played: m.played, moved: m.moved, euro: me? me.O.name : null, mgr: mgrName };
  }
  // nothing of the proposal is wider than the screen, cut off or run together (measured as the browser laid it out)
  function fit(){ const W = window.innerWidth, bad = [];
    document.querySelectorAll('#main .q5c *, #act *').forEach(e => { const b = e.getBoundingClientRect(); if (b.width > 0 && (b.right > W + 0.5 || b.left < -0.5)) bad.push('outside the screen: ' + (e.className || e.tagName)); if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && !e.classList.contains('q5c-t')) bad.push('wider than its own box (cut off, or spilling over its neighbour): ' + (e.className || e.tagName)); });   // (a box whose words spill out of it keeps its own size, so its edges alone would not show the fault)
    document.querySelectorAll('#main .q5c section.card').forEach(c => { const cb = c.getBoundingClientRect(); c.querySelectorAll('*').forEach(e => { const b = e.getBoundingClientRect(); if (b.width > 0 && (b.right > cb.right + 0.5 || b.left < cb.left - 0.5)) bad.push('outside its card: ' + (e.className || e.tagName)); }); });
    document.querySelectorAll('#act .b').forEach(b => { const h = b.getBoundingClientRect().height; if (h < 44) bad.push('a button ' + Math.round(h) + ' points high: ' + b.textContent.trim()); if (b.scrollWidth > b.clientWidth + 1) bad.push('a button label cut off: ' + b.textContent.trim()); });
    document.querySelectorAll('.q5c-row').forEach(rw => { const ns = rw.querySelectorAll('.q5c-n'), ts = rw.querySelectorAll('.q5c-t'); for (let i = 0; i < ns.length; i++){ const a = ts[i].getBoundingClientRect(), b = ns[i].getBoundingClientRect(); if (b.left < a.right + 2) bad.push('a figure running into its bar'); } });
    const act = document.getElementById('act').getBoundingClientRect(), nav = document.getElementById('nav').getBoundingClientRect();
    return { bad: [...new Set(bad)], bar: Math.round(act.height), nav: Math.round(nav.height) }; }
  window.QB5CL = { show, fit };
})();
