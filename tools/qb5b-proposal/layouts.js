// Stage Q, Q-b5b: THE LAYOUT PROPOSAL of 16 December 2026. NOT PART OF THE GAME. Draws the PROPOSED Money views (Summary, Forecast,
// Statement) into the page of a built game, for pictures only, from the figures forecast.js works out of the real game state. The
// game itself is not changed. The styles here are the proposal's own (every class begins q5); if the screens are approved they
// are built into ui.html properly and this file is no longer needed. See MATCHDAY-STAGE-Q-B5B-PROPOSAL.md.
(function(){
const CSS = `
body.pd .q5b .q5-mview{margin:0 0 10px}
body.pd .q5b .kv>span:last-child{white-space:nowrap}
body.pd .q5b .q5-est{display:inline-block;margin-left:8px;padding:1px 6px 0;border:1px solid var(--amber);border-radius:4px;color:var(--amber);font-size:10px;font-weight:700;letter-spacing:1.2px;vertical-align:1px}
body.pd .q5b .q5-lede{color:var(--tx2);font-size:13.5px;line-height:1.4;margin:2px 0 6px}
body.pd .q5b .kv>span.q5-pos{color:var(--ok)} body.pd .q5b .kv>span.q5-neg{color:var(--warn)}
body.pd .q5b .q5-row{border-bottom:1px solid var(--line2)} body.pd .q5b .q5-row>.kv{border-bottom:0} body.pd .q5b .q5-row:last-child{border-bottom:0}
body.pd .q5b .q5-sub{color:var(--mut);font-size:12.5px;line-height:1.35;margin:-4px 0 7px}
body.pd .q5b .kv.q5-in{padding:3px 0 3px 14px;font-size:13.5px;border-bottom:0} body.pd .q5b .kv.q5-in>span:first-child{color:var(--mut)} body.pd .q5b .kv.q5-in>span:last-child{color:var(--tx2);font-weight:500}
body.pd .q5b .kv.q5-tot{border-top:1px solid var(--line);border-bottom:0;margin-top:2px;padding:10px 12px;margin:4px -12px 0;background:var(--panel2)} body.pd .q5b .kv.q5-tot>span:first-child{color:var(--tx);font-weight:700} body.pd .q5b .kv.q5-tot>span:last-child{font-size:19px;font-weight:700}
body.pd .q5b .kv.q5-mid{border-top:1px solid var(--line);border-bottom:1px solid var(--line)} body.pd .q5b .kv.q5-mid>span:first-child{color:var(--tx);font-weight:700}
body.pd .q5b .q5-row.q5-key .kv.q5-in{padding:8px 0 8px 14px} body.pd .q5b .q5-row.q5-key .kv.q5-in>span:first-child{color:var(--tx)} body.pd .q5b .q5-row.q5-key .kv.q5-in>span:last-child{color:var(--tx);font-weight:600}
body.pd .q5b .q5-row.q5-key{border-left:3px solid var(--amber);margin-left:-12px;padding-left:9px;background:rgba(255,172,34,.08)}
body.pd .q5b h3{font-size:11.5px;font-weight:700;color:var(--tx2);text-transform:uppercase;letter-spacing:1.1px;margin:14px 0 0;padding-bottom:3px;border-bottom:1px solid var(--line)}
body.pd .q5b .q5-status{border-left:3px solid var(--ok);background:rgba(117,197,166,.08);margin:10px -12px -10px;padding:10px 12px 11px 9px;border-radius:0 0 11px 11px;font-size:14px;line-height:1.4;color:var(--tx)} body.pd .q5b .q5-status.q5-warn{border-left-color:var(--warn);background:rgba(240,138,117,.1)} body.pd .q5b .q5-status b{display:block;font-size:15px;margin-bottom:2px} body.pd .q5b .q5-status .dim{font-size:13px}
body.pd .q5b ul.q5-plain{margin:4px 0 2px;padding-left:18px;color:var(--tx2);font-size:13.5px;line-height:1.45} body.pd .q5b ul.q5-plain li{margin:0 0 3px}
body.pd .q5b .q5-st{display:grid;grid-template-columns:1fr auto 100px 12px;column-gap:8px;align-items:center;min-height:44px;padding:4px 0;border-bottom:1px solid var(--line2);font-size:14.5px;font-variant-numeric:tabular-nums}
body.pd .q5b .q5-st.q5-hd{min-height:0;padding:2px 0 6px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--mut);font-weight:700;border-bottom:1px solid var(--line)}
body.pd .q5b .q5-st .q5-wk{color:var(--tx);font-weight:600} body.pd .q5b .q5-st .q5-wk small{display:block;color:var(--mut);font-size:11.5px;font-weight:500;margin-top:1px}
body.pd .q5b .q5-st .q5-mv,body.pd .q5b .q5-st .q5-bl{text-align:right;font-weight:600} body.pd .q5b .q5-st .q5-bl{color:var(--tx)} body.pd .q5b .q5-st .q5-mv.q5-pos{color:var(--ok)} body.pd .q5b .q5-st .q5-mv.q5-neg,body.pd .q5b .q5-st .q5-bl.q5-neg{color:var(--warn)} body.pd .q5b .q5-st .q5-mv.q5-na{color:var(--mut);font-weight:500;font-size:12.5px}
body.pd .q5b .q5-st .q5-chev{color:var(--sky);text-align:right;font-size:15px}
body.pd .q5b .q5-st.q5-cur{background:var(--panel2);margin:0 -12px;padding:6px 12px 6px 9px;border-left:3px solid var(--amber)}
body.pd .q5b .q5-st.q5-sm{background:rgba(134,197,238,.08);margin:0 -12px;padding:6px 12px 6px 9px;border-left:3px solid var(--sky)}
body.pd .q5b .q5-st.q5-open{border-bottom:0}
body.pd .q5b .q5-ent{padding:0 0 8px 12px;border-bottom:1px solid var(--line2)} body.pd .q5b .q5-ent.q5-sm{background:rgba(134,197,238,.08);margin:0 -12px;padding:0 12px 8px 24px} body.pd .q5b .q5-ent .kv{font-size:13.5px;padding:3px 0;border-bottom:0} body.pd .q5b .q5-ent .kv>span:first-child{color:var(--tx2);font-weight:400;white-space:normal} body.pd .q5b .q5-ent .q5-foot{color:var(--mut);font-size:12px;margin-top:3px}
body.pd .q5b .q5-seas{font-size:11.5px;color:var(--sky);font-weight:700;letter-spacing:1.3px;text-transform:uppercase;margin:14px 0 0;padding-bottom:4px;border-bottom:1px solid var(--line)}
body.pd .q5b .q5-recon{color:var(--tx2);font-size:13px;line-height:1.4;margin:10px 0 0}
body.pd .q5b .q5-more{margin:10px 0 0;width:100%}
`;
const A = () => window.__sm91, Q = window.QB5B;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function tools(){ const E = A().E; const money = n => (n < 0? '-' : '') + '£' + E.fmt(Math.abs(Math.round(n))), sg = n => (n > 0? '+' : '') + money(n), cls = n => n > 0? 'q5-pos' : n < 0? 'q5-neg' : ''; return { E, money, sg, cls }; }
const kv = (a, b, c) => `<div class="kv ${c || ''}"><span>${a}</span><span>${b}</span></div>`;
const kvc = (a, n, t, c) => `<div class="kv ${c || ''}"><span>${a}</span><span class="${t.cls(n)}">${t.sg(n)}</span></div>`;
const row = (inner, sub, c) => `<div class="q5-row ${c || ''}">${inner}${sub? `<p class="q5-sub">${sub}</p>` : ''}</div>`;
function limitStatus(f, t, short){ const c = f.cash, L = t.money(f.limit), beyondNow = f.balance < -f.limit;
  if (beyondNow && c.over0 > 0) return { warn: 1, head: `Beyond the overdraft limit now`, short: `beyond it now, week ${c.over0} of 8`, text: `The balance is past the limit of ${L}. This is week ${c.over0} of the 8 the bank allows.` + (c.sack? ` On this forecast the bank calls in the overdraft at the end of week ${c.sack}.` : '') };
  if (c.reach !== null){ const n = c.reach - f.week; return { warn: 1, head: `Overdraft limit reached in week ${c.reach}`, short: `week ${c.reach}, ${n === 0? 'this week' : 'in ' + n + ' week' + (n === 1? '' : 's')}`, text: `${n === 0? 'This week' : n + ' week' + (n === 1? '' : 's') + ' from now'}, on this forecast, the balance passes the limit of ${L}.` + (c.sack? ` Eight weeks in a row beyond it and the bank calls in the overdraft: on this forecast, at the end of week ${c.sack}.` : ` It is not forecast to stay beyond it for eight weeks in a row this season.`) }; }
  if (c.reachAtSummer) return { warn: 1, head: `Overdraft limit reached at the summer wage payment`, short: `at the summer wage payment`, text: `The balance stays within the limit of ${L} through week 42, and passes it when the summer wages are paid.` };
  const lowSummer = c.closing < c.lowest.close, low = lowSummer? c.closing : c.lowest.close, where = lowSummer? 'after the summer wages are paid' : c.lowest.w === 0? 'today' : 'at the end of week ' + c.lowest.w;
  return { warn: 0, head: `Overdraft limit not expected to be reached`, short: `not expected to be reached`, text: `On this forecast the balance stays within the limit of ${L}. Its lowest point is ${t.money(low)}, ${where}.` }; }
function buttons(on){ return `<div class="grid3 tabs q5-mview">${[['summary', 'Summary'], ['forecast', 'Forecast'], ['statement', 'Statement']].map(([k, n]) => `<button class="b ${on === k? 'on' : ''}"${on === k? ' aria-pressed="true"' : ''}>${n}</button>`).join('')}</div>`; }
function forecastView(){ const t = tools(), st = A().S.state, f = Q.forecast(t.E, st), c = f.cash, u = st.clubs[st.userClub], W = t.E.CFG.WEEKS, SW = t.E.CFG.SUMMER_WEEKS; const I = k => f.income.find(x => x.k === k), C = k => f.costs.find(x => x.k === k);
  const op = f.operating, s = limitStatus(f, t);
  const a = `<section class="card"><h2>The season as the club stands<span class="q5-est">ESTIMATE</span></h2><p class="q5-lede">A whole season at today's wages, prices and support. It changes as soon as you sign or sell a player, change your staff, your prices or your ground.</p>
    ${kv('Turnover', t.money(f.turnover))}${kv('Running costs', t.money(-f.running))}
    <div class="kv q5-tot"><span>Operating ${op < 0? 'loss' : 'profit'}</span><span class="${t.cls(op)}">${t.sg(op)}</span></div>
    <h3>Turnover</h3>${f.income.map(x => row(kv(x.label, t.money(x.amount)), esc(x.note))).join('')}
    <h3>Running costs</h3>
    ${row(kv(`Player wages, ${W + SW} weeks`, t.money(-(C('wages').amount + C('summer').amount))) + kv(`${W} weeks at ${t.money(f.wage)}`, t.money(-C('wages').amount), 'q5-in'), '')}
    ${row(kv(`Summer, ${SW} weeks in one sum`, t.money(-C('summer').amount), 'q5-in'), '', 'q5-key')}
    ${row(kv('Staff wages', t.money(-C('staff').amount)), esc(C('staff').note) + `, ${W} weeks`)}
    ${f.youth? row(kv('Youth team wages', t.money(-C('youth').amount)), esc(C('youth').note) + `, ${W} weeks`) : ''}
    ${row(kv('Ground upkeep', t.money(-C('upkeep').amount)), esc(C('upkeep').note) + `, ${W} weeks`)}
    <p class="q5-sub" style="margin:8px 0 0">Transfers, building work, loans and bank interest are not part of the operating result. They are below.</p></section>`;
  const wkTxt = f.week === W? `week ${W}` : `weeks ${f.week} to ${W}`, n = f.weeksLeft;
  const inSub = [`${c.nHome} home league match${c.nHome === 1? '' : 'es'}`].concat(c.cupTies.map(x => esc(x.label))).concat(c.pending.map(x => esc(x.label) + (f.assumed.length? ' (assumed)' : ''))).concat(f.notCounted.winBonus? ['win bonuses at 2 wins in 5'] : []).join('; ');
  const intr = c.interest;
  const b = `<section class="card"><h2>Cash from now to the summer<span class="q5-est">ESTIMATE</span></h2><p class="q5-lede">From today's balance, week by week, counting what is known or already scheduled.</p>
    ${kv('Balance today', `<span class="${f.balance < 0? 'q5-neg' : ''}">${t.money(f.balance)}</span>`)}
    ${row(kvc(`To come in, ${wkTxt}`, c.inGates + c.inOther, t), inSub)}
    ${row(kvc(`Wages, staff and upkeep`, -c.outRun, t), `${n} week${n === 1? '' : 's'} at today's rates` + (f.build? `; upkeep rises when the new stand opens` : ''))}
    ${f.loan? row(kvc('Loan repayments', -c.outLoan, t), `${Math.min(f.loan.weeksLeft, n)} of ${t.money(f.loan.weekly)}` + (f.loan.afterSeason? `; ${f.loan.afterSeason} more fall next season` : '; the loan is then paid off')) : ''}
    ${intr? row(kvc(intr < 0? 'Overdraft interest' : 'Bank interest', intr, t), intr < 0? '0.25% a week on what is owed' : '0.1% a week on money in the bank') : ''}
    <div class="kv q5-mid"><span>Balance after week ${W}</span><span class="${c.afterLast < 0? 'q5-neg' : ''}">${t.money(c.afterLast)}</span></div>
    ${row(kvc('Television and prize money', c.tv + c.prize, t), `paid when the season ends; prize money ${f.played? 'if you finish where you are now, ' + Q.ord(f.pos) : 'at ' + Q.ord(f.pos)}`)}
    ${row(kvc(`Summer wages, ${SW} weeks`, -c.summerWages, t), `paid in one sum when the season ends`, 'q5-key')}
    ${c.clawback? row(kvc(`Sponsor's clawback`, -c.clawback, t), `counted because you are in a place that triggers it today, ${Q.ord(f.pos)}`) : ''}
    <div class="kv q5-tot"><span>Forecast closing balance</span><span class="${c.closing < 0? 'q5-neg' : ''}">${t.money(c.closing)}</span></div>
    <div class="q5-status ${s.warn? 'q5-warn' : ''}"><b>${s.head}</b>${s.text}</div></section>`;
  const oo = Q.oneOffs(t.E, st), loanLine = f.loan? row(kv('Loan repayments still to come', `${f.loan.weeksLeft} of ${t.money(f.loan.weekly)}`), `${t.money(f.loan.weekly*f.loan.weeksLeft)} in all, of which ${t.money(Math.round(f.loan.weekly*f.loan.weeksLeft - st.loan.amount*f.loan.weeksLeft/t.E.CFG.LOAN_WEEKS))} is interest`) : '';
  const cc = `<section class="card"><h2>One-off movements this season</h2><p class="q5-lede">What has actually happened${oo.complete? '' : ` since week ${oo.since}, as far back as the record goes`}. Not part of the operating result.</p>
    ${oo.rows.length? oo.rows.map(r => kvc(esc(r.label) + (r.n > 1? ` (${r.n})` : ''), r.amount, t)).join('') : '<p class="q5-sub" style="margin:0 0 4px">None so far this season.</p>'}${loanLine}</section>`;
  const nc = f.notCounted, not = ['cup ties not yet drawn, and cup prize money', `matches shown live on television (${t.money(nc.liveTv)} a time in this division)`, 'transfers, building or anything else not yet decided', 'fines and repair bills'].concat(nc.promo? [`the promotion bonus (${t.money(nc.promo)})`] : []).concat(nc.clawback? [`the sponsor's clawback if you go down (${t.money(nc.clawback)})`] : []);
  const dd = `<section class="card"><h2>What the forecast counts</h2><ul class="q5-plain"><li><b>Counted:</b> every home league match on the fixture list, at today's ticket price and support; cup ties already drawn; wages, staff and upkeep at today's rates; loan repayments; bank or overdraft interest, week by week; television and prize money; the summer wages.</li><li><b>Not counted:</b> ${not.join('; ')}.</li><li>Results and crowds are uncertain. Treat it as an indication, not a promise.</li></ul></section>`;
  return a + b + cc + dd; }
function summaryCard(){ const t = tools(), st = A().S.state, f = Q.forecast(t.E, st), s = limitStatus(f, t), op = f.operating, c = f.cash;
  return `<section class="card"><h2>This season as things stand<span class="q5-est">ESTIMATE</span></h2>
    <div class="kv"><span>Operating ${op < 0? 'loss' : 'profit'}</span><span class="${t.cls(op)}">${t.sg(op)} a season</span></div>
    <div class="kv"><span>Forecast closing balance</span><span class="${c.closing < 0? 'q5-neg' : ''}">${t.money(c.closing)}</span></div>
    <div class="kv"><span>Overdraft limit</span><span class="${s.warn? 'q5-neg' : 'q5-pos'}">${s.short}</span></div>
    <p class="q5-sub" style="margin:6px 0 0">The closing balance is after the summer wages (${t.money(c.summerWages)}, ten weeks paid in one sum). The workings are on Forecast.</p></section>`; }
function statementView(o){ o = o || {}; const t = tools(), st = A().S.state, s = Q.statement(t.E, st, o.cap), open = new Set(o.open || []), rows = s.rows.slice().reverse(), limit = o.limit || rows.length, W = t.E.CFG.WEEKS; let html = `<div class="q5-st q5-hd"><span>Week</span><span>Movement</span><span style="text-align:right">Balance</span><span></span></div>`, lastSeason = null, shown = 0;
  for (const r of rows){ if (shown >= limit) break; shown++; const key = `${r.s}-${r.w}-${r.kind}`, isOpen = open.has(key);
    if (r.s !== lastSeason && !(r.kind === 'summer')){ if (lastSeason !== null || rows.some(x => x.s !== r.s)) html += `<div class="q5-seas">Season ${r.s}</div>`; lastSeason = r.s; }
    if (r.kind === 'summer' && r.s !== lastSeason){ html += `<div class="q5-seas">Season ${r.s}</div>`; lastSeason = r.s; }
    const label = r.kind === 'summer'? `Summer<small>after week ${W}</small>` : r.current? `Wk ${r.w}<small>this week so far</small>` : r.partial? `Wk ${r.w}<small>part of the week only</small>` : `Wk ${r.w}`;
    const mv = r.partial? `<span class="q5-mv q5-na">not complete</span>` : (r.current && !r.entries.length)? `<span class="q5-mv q5-na">nothing yet</span>` : `<span class="q5-mv ${t.cls(r.net)}">${t.sg(r.net)}</span>`;
    html += `<div class="q5-st ${r.current? 'q5-cur' : ''} ${r.kind === 'summer'? 'q5-sm' : ''} ${isOpen? 'q5-open' : ''}"><span class="q5-wk">${label}</span>${mv}<span class="q5-bl ${r.close < 0? 'q5-neg' : ''}">${t.money(r.close)}</span><span class="q5-chev">${r.entries.length? (isOpen? '&#9662;' : '&#9656;') : ''}</span></div>`;
    if (isOpen) html += `<div class="q5-ent ${r.kind === 'summer'? 'q5-sm' : ''}">${r.entries.map(l => `<div class="kv"><span>${esc(l.label)}</span><span class="${t.cls(l.amount)}">${t.sg(l.amount)}</span></div>`).join('')}<p class="q5-foot">${r.partial? 'Earlier movements of this week are no longer on record. Closed at ' + t.money(r.close) + '.' : 'Opened at ' + t.money(r.open) + ', closed at ' + t.money(r.close) + '.'}</p></div>`; }
  const rest = rows.length - shown, sum = s.rows.reduce((a, r) => a + r.net, 0);
  if (rest > 0) html += `<button class="b q5-more">Show ${rest} earlier week${rest === 1? '' : 's'}</button>`;
  else if (!s.truncated) html += `<div class="q5-st"><span class="q5-wk">Opening balance<small>when you took charge</small></span><span></span><span class="q5-bl ${s.opening < 0? 'q5-neg' : ''}">${t.money(s.opening)}</span><span></span></div>`;
  else html += `<p class="q5-recon"><b>Earlier weeks are no longer on record.</b> The game keeps the latest ${s.cap} movements. The oldest week shown is only part of that week, so it has a closing balance but no total.</p>`;
  const recon = rest > 0? '' : !s.truncated? `<p class="q5-recon">Opening balance ${t.money(s.opening)}, ${sum < 0? 'less' : 'plus'} every movement shown (${t.sg(sum)}), is your balance today: <b>${t.money(s.balance)}</b>.</p>` : `<p class="q5-recon">Each balance is worked back from your balance today, <b>${t.money(s.balance)}</b>, through every movement on record, so the statement always agrees with it.</p>`;
  return `<section class="card"><h2>Weekly statement</h2><p class="q5-lede">Each week's movement and the balance it left. Tap a week for its transactions.</p>${html}${recon}</section>`; }
window.QB5BL = { show(view, o){ const main = document.getElementById('main'); if (!document.getElementById('q5bcss')){ const s = document.createElement('style'); s.id = 'q5bcss'; s.textContent = CSS; document.head.appendChild(s); }
    const old = main.querySelector('.q5b'); if (old) old.remove(); const tabs = main.querySelector('.grid2.tabs'), h1 = main.querySelector('h1'); const secs = Array.from(main.querySelectorAll('section.card')); const wrap = document.createElement('div'); wrap.className = 'q5b';
    if (view === 'summary'){ const first = secs[0], loan = secs.find(x => /Bank loan/i.test((x.querySelector('h2') || {}).textContent || '')), past = secs.find(x => /Past seasons/i.test((x.querySelector('h2') || {}).textContent || ''));
      for (const k of Array.from(first.querySelectorAll('.kv'))) if (/^Turnover/.test(k.firstElementChild.textContent)) k.remove();
      wrap.innerHTML = buttons('summary'); (h1 || tabs).after(wrap); wrap.appendChild(first); const d = document.createElement('div'); d.innerHTML = summaryCard(); wrap.appendChild(d.firstElementChild); if (loan){ const t = tools(), g = A().S.state, u = g.clubs[g.userClub]; for (const p of Array.from(loan.querySelectorAll('p'))) if (/The limit is half your turnover/.test(p.textContent)) p.innerHTML = p.innerHTML.replace(/The limit is half your turnover \(gates, television and sponsorship\), so it grows as the club does\./, `The limit is half of what the bank reckons a season's gates, television and sponsorship to be (${t.money(Math.round(t.E.turnover(g, u)/1000)*1000)}), so it grows as the club does.`); wrap.appendChild(loan); } if (past) wrap.appendChild(past); for (const x of secs) if (!wrap.contains(x)) x.remove(); return 'summary'; }
    for (const x of secs) x.remove(); wrap.innerHTML = buttons(view) + (view === 'forecast'? forecastView() : statementView(o)); (h1 || tabs).after(wrap); return view; },
  keys(){ const t = tools(); return Q.statement(t.E, A().S.state).rows.map(r => `${r.s}-${r.w}-${r.kind}`); } };
})();
