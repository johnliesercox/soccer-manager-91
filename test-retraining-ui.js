'use strict';
// The position retraining screens (Milestone 2, slice 3b), through the built game in the headless harness:
//   1. nobody retrained: the training card, the squad list and the player's page say nothing new but the offer
//   2. the two uses of the priority place: Extra coaching or Learn a position; what each position takes and gives, from the engine
//   3. progress: the position, the weeks done and to go as the engine has them, week by week through real weeks of the game
//   4. paused by an injury and by low fitness; what a change of intensity does to the weeks to go
//   5. a pause keeps the work: another player given the place, extra coaching, no priority player; and resuming
//   6. a change of position: the confirmation with the exact weeks to be lost; No changes nothing; Yes discards them
//   7. replacing a learned position: the confirmation names it; it stays his until the new course is finished
//   8. completion: in the news, the place empty, nothing chosen for the manager
//   9. the squad list: the second position by his own, the mark when the game plays him in it (95% and 90%), the old mark untouched
//  10. the three ways of showing it, in a development build only; a release shows the first and has no chooser
//  11. a goalkeeper; a phone-width screen; the names and states a screen reader is given
//  12. hot-seat: each manager's course is his own
//  13. the 1.8.0 rules switch: nothing of it is shown, even with second positions written into the game
// Run after python3 build.py:  node test-retraining-ui.js
const fs = require('fs'), os = require('os'), path = require('path');
const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const seeded = async (H, seed, club) => { const A = H.app(); const g = A.E.newGame({ seed, userClub: club }); g.managers[0].managerName = 'John'; A.S.state = g; A.go('home'); await H.sleep(80); return g; };
const q = (H, s) => Array.from(H.d.querySelectorAll(s));
const panel = H => (H.d.querySelector('.tplan') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim();
const row = (H, p) => { const r = H.d.querySelector(`tr[data-a="toggle"][data-id="${p.id}"]`); return r? r.textContent.replace(/\s+/g, ' ').trim() : ''; };
const W = { DEF: 'defence', MID: 'midfield', FWD: 'attack' }, wk = n => n === 1? '1 week' : n + ' weeks';
const unsack = s => { if (s.gameOver){ s.gameOver = null; s.sackOffer = null; } };

(async () => {
  // ---- 1 to 11: one manager on a wide screen ----
  {
    const H = boot(); await H.start(['John']); const st = await seeded(H, 19911127, 50); const A = H.app(), E = A.E, S = A.S, u = st.clubs[st.userClub];
    const sq = () => E.squadOf(st, u), fitMan = pos => { const p = sq().filter(x => x.pos === pos).sort((a, b) => a.skill - b.skill)[0]; p.age = 26; p.fitness = 100; p.injury = 0; return p; };
    const d = fitMan('DEF'), f = fitMan('FWD'), gk = sq().find(p => p.pos === 'GK'); E.setStaff(st, 'coach', 1);
    await H.click('[data-nav="squad"]');

    // ---- 1. nobody retrained ----
    ok(!H.has('[data-a="primode"]') && !H.has('[data-a="retrain"]') && !H.has('.lbar') && !H.has('.ask'), 'with no priority player there is no choice of work, no course and no question');
    ok(/Nobody\. One player can have extra coaching: he improves twice as fast, .* Or he can learn a second position instead\./.test(panel(H)), 'the card offers the second use in one sentence');
    ok(!H.has('tr[data-a="toggle"] .p2') && !H.has('tr[data-a="toggle"] .in2') && !/A position a player has learned/.test(H.text()), 'the squad list shows no second position, no mark and no line about them');
    ok(!('retrain' in u) && sq().every(p => !('pos2' in p) && !('learn' in p)), 'and nothing is written on the club or on any player');

    // ---- 2. the two uses of the priority place ----
    await H.click('[data-a="trainpick"]'); ok(/Or the same place can teach an outfield player a second position, at any age/.test(H.text()) && /Learning a position is open to any outfield player/.test(H.text()), 'the list of players says what the place can also do');
    await H.click(`[data-a="priority"][data-id="${d.id}"]`);
    const modes = q(H, '[data-a="primode"]'); ok(modes.length === 2 && modes.map(b => b.textContent).join() === 'Extra coaching,Learn a position' && modes[0].classList.contains('on') && modes[0].getAttribute('aria-pressed') === 'true' && modes[1].getAttribute('aria-pressed') === 'false', 'a priority player has two uses, Extra coaching chosen');
    ok(u.priority === d.id && !('retrain' in u) && E.coachedOf(st, u) === d && !H.has('[data-a="retrain"]'), 'and until Learn a position is chosen he is on extra coaching, as in slice 2');
    await H.click('[data-a="primode"][data-m="learn"]');
    ok(!('retrain' in u) && E.coachedOf(st, u) === d, 'looking at the positions changes nothing');
    const opts = q(H, '[data-a="retrain"]'), R0 = E.retrainInfo(st, u, d);
    ok(opts.length === 2 && opts.map(b => b.dataset.to).join() === 'MID,FWD' && R0.options.length === 2, 'a defender is offered midfield and attack');
    for (const o of R0.options){ const b = opts.find(x => x.dataset.to === o.to).textContent.replace(/\s+/g, ' ');
      ok(new RegExp(`Learn ${W[o.to]}\\s*${wk(o.weeks)}, then ${Math.round(o.as*100)}% of his skill there`).test(b) && o.weeks === E.retrainWeeks(u, d, o.to), `${W[o.to]}: the weeks are the engine's (${o.weeks}) and the share is the rule's (${o.as})`); }
    ok(R0.options[0].weeks === 12 && R0.options[0].as === 0.95 && R0.options[1].weeks === 20 && R0.options[1].as === 0.9, 'twelve weeks and 95% for the neighbouring position, twenty and 90% for the distant one (an Average coach, a player of 26, Normal)');
    ok(/Giving the place to another player or to extra coaching pauses the course and keeps the weeks done\. Choosing a different position discards them\./.test(panel(H)) && /Light or Hard training, or a different coach, changes the weeks to go from then on/.test(panel(H)), 'the card says what pausing, changing position and changing intensity do');
    await H.click('[data-a="retrain"][data-to="MID"]');
    ok(u.retrain === 'MID' && u.priority === d.id && E.learnerOf(st, u).p === d && E.coachedOf(st, u) === null && !H.has('.ask'), 'a first course starts at once, with nothing to confirm: the engine has him learning midfield');
    ok(/Gareth|learning midfield: 12 weeks to go/.test(H.toast()) && /is learning midfield: 12 weeks to go\./.test(H.toast()), 'and the message says so');

    // ---- 3. progress, through real weeks ----
    const prog = () => { const R = E.retrainInfo(st, u, d), o = R.options.find(x => x.current); return { R, o }; };
    let agree = 0, weeks = 0;
    for (let w = 0; w < 7; w++){ d.ban = 9; d.fitness = 100; d.injury = 0; E.advanceWeek(st); unsack(st); A.go('squad'); await H.sleep(30); const { o } = prog(), t = panel(H), bar = H.d.querySelector('.lbar'); weeks++;
      if (o && o.done === weeks && o.left === 12 - weeks && d.learn.w === weeks && new RegExp(`Learning midfield\\. ${wk(o.done)} done, ${wk(o.left)} to go\\.`).test(t) && bar && +bar.getAttribute('aria-valuenow') === Math.round(o.share*100) && bar.querySelector('i').style.width === Math.round(o.share*100) + '%' && new RegExp(`learning midfield \\(${wk(o.left)} to go\\)`).test(t)) agree++; }
    ok(agree === 7, `in each of seven real weeks the card shows the weeks done and to go that the engine holds, and the bar the share of the work (${agree} of 7)`);
    ok(/When it is finished he can play in midfield at 95% of his skill, for good\. His own position stays his best\./.test(panel(H)), 'and what he will be worth there');
    const bar = H.d.querySelector('.lbar'); ok(bar.getAttribute('role') === 'progressbar' && /learning midfield, 7 weeks done, 5 weeks to go/.test(bar.getAttribute('aria-label')) && bar.getAttribute('aria-valuemin') === '0' && bar.getAttribute('aria-valuemax') === '100', 'the bar is named and valued for a screen reader');
    ok(q(H, '[data-a="primode"]')[1].classList.contains('on') && q(H, '[data-a="retrain"]').length === 1 && /Change to attack/.test(q(H, '[data-a="retrain"]')[0].textContent), 'Learn a position is marked as chosen, and the other position is offered as a change');

    // ---- 4. paused, and a change of intensity ----
    d.injury = 3; A.render(); ok(/Note Paused: he is injured\. The weeks he has done are kept, and the course carries on when he is fit\./.test(panel(H)) && /learning midfield \(5 weeks to go, paused\)/.test(panel(H)) && prog().R.paused === 'injured', 'injured: paused, with the weeks kept, on the card and in its one-line summary');
    const before = d.learn.done; E.retrainWeek(st, u); ok(d.learn.done === before && d.learn.w === 7, 'and the engine does not count the week');
    d.injury = 0; d.fitness = 65; A.render(); ok(/Note Paused: his fitness is under 70, so he is being rested\. The weeks he has done are kept, and the course carries on when he recovers\./.test(panel(H)) && prog().R.paused === 'tired', 'under 70 fitness: rested, with the weeks kept');
    d.fitness = 100; A.render(); ok(!/Paused/.test(panel(H)) && prog().R.paused === null, 'fit again: no note');
    await H.click('[data-a="training"][data-t="hard"]'); ok(u.training === 'hard' && prog().o.left === 4 && /7 weeks done, 4 weeks to go/.test(panel(H)), 'Hard training: five weeks to go become four, on the card at once');
    await H.click('[data-a="training"][data-t="light"]'); ok(prog().o.left === 7 && /7 weeks done, 7 weeks to go/.test(panel(H)), 'Light: seven');
    await H.click('[data-a="training"][data-t="normal"]'); ok(prog().o.left === 5 && /7 weeks done, 5 weeks to go/.test(panel(H)), 'Normal again: five, and the weeks done have not moved');

    // ---- 5. a pause keeps the work ----
    await H.click('[data-a="trainpick"]'); ok(/learning midfield: 7 weeks done, 5 weeks to go/.test(H.text()), 'the list of players shows the course against his name');
    await H.click(`[data-a="priority"][data-id="${f.id}"]`);
    ok(u.priority === f.id && !('retrain' in u) && d.learn.to === 'MID' && d.learn.w === 7 && d.learn.done === 7, 'another player given the place: the course stops and its seven weeks stay on the player');
    ok(new RegExp(`${d.name}'s course in midfield is paused, and the 7 weeks he has done are kept\\.`).test(H.toast()), 'and the message says they are kept');
    await H.click('[data-a="trainpick"]'); ok(/7 weeks towards midfield kept/.test(H.text()), 'the list shows the kept weeks against his name'); await H.click(`[data-a="priority"][data-id="${d.id}"]`);
    ok(/He has done 7 weeks towards midfield\. They are kept: choose Learn a position to carry on\./.test(panel(H)) && E.coachedOf(st, u) === d, 'chosen again he is on extra coaching, and the card says his weeks are waiting');
    await H.click('[data-a="primode"][data-m="learn"]'); ok(/Learn midfield\s*7 weeks done, 5 weeks to go \(kept\), then 95% of his skill there/.test(panel(H)), 'the position shows the weeks done and to go');
    await H.click('[data-a="retrain"][data-to="MID"]'); ok(!H.has('.ask') && u.retrain === 'MID' && d.learn.w === 7 && /is learning midfield: 7 weeks done, 5 weeks to go\./.test(H.toast()), 'resumed with nothing to confirm, at seven weeks done');
    await H.click('[data-a="primode"][data-m="coach"]'); ok(!('retrain' in u) && u.priority === d.id && d.learn.w === 7 && /is on extra coaching\. His course in midfield is paused, and the 7 weeks he has done are kept\./.test(H.toast()), 'moved to extra coaching: paused, the weeks kept, and the message says so');
    await H.click('[data-a="primode"][data-m="learn"]'); await H.click('[data-a="retrain"][data-to="MID"]');
    await H.click('[data-a="nopriority"]'); ok(!('priority' in u) && !('retrain' in u) && d.learn.w === 7 && /No priority player\..*course in midfield is paused, and the 7 weeks he has done are kept\./.test(H.toast()), 'no priority player: paused, the weeks kept');
    S.pid = d.id; S.from = 'squad'; A.go('player'); await H.sleep(30); ok(/He has done 7 weeks towards midfield\. They are kept until he carries on, or learns something else\./.test(H.text()), 'his own page says the same');
    await H.click(`[data-a="priority"][data-id="${d.id}"]`); A.go('squad'); await H.sleep(30); await H.click('[data-a="primode"][data-m="learn"]'); await H.click('[data-a="retrain"][data-to="MID"]'); ok(u.retrain === 'MID' && prog().o.done === 7, 'and he is learning again');

    // ---- 6. a change of position ----
    const snap = () => JSON.stringify([u.priority, u.retrain, d.learn, d.pos2]);
    const s0 = snap(); await H.click('[data-a="retrain"][data-to="FWD"]');
    ok(H.has('.ask') && snap() === s0, 'choosing attack with seven weeks done towards midfield asks first, and nothing has changed');
    const ask = H.d.querySelector('.ask'), at = ask.textContent.replace(/\s+/g, ' ');
    ok(/Learn attack\?/.test(at) && new RegExp(`This discards work\\. ${d.name} has done 7 weeks towards midfield\\. They will be lost for good`).test(at), 'the question says exactly how many weeks will be lost, and towards what: ' + at.slice(0, 120));
    const yes = H.d.querySelector('[data-a="retrainyes"]'), no = H.d.querySelector('[data-a="retrainno"]'); ok(yes.textContent === 'Discard 7 weeks, learn attack' && no.textContent === 'No, keep things as they are', 'the two answers say what they do');
    ok(ask.getAttribute('role') === 'group' && H.d.getElementById(ask.getAttribute('aria-labelledby')).textContent === 'Learn attack?' && H.d.activeElement === no, 'the question is a named group, and the safe answer has the focus');
    ok(!q(H, '[data-a="retrain"]').length, 'while it is asked there is nothing else to choose in its place');
    await H.click('[data-a="retrainno"]'); ok(!H.has('.ask') && snap() === s0 && /Nothing changed/.test(H.toast()) && /Learning midfield\. 7 weeks done, 5 weeks to go/.test(panel(H)), 'No: nothing changed, and the course is as it was');
    await H.click('[data-a="retrain"][data-to="FWD"]'); A.go('home'); await H.sleep(20); A.go('squad'); await H.sleep(20); ok(!H.has('.ask') && snap() === s0, 'leaving the screen drops the question and changes nothing');
    await H.click('[data-a="retrain"][data-to="FWD"]'); await H.click('[data-a="retrainyes"]');
    ok(u.retrain === 'FWD' && !d.learn && E.retrainInfo(st, u, d).options.find(o => o.current).done === 0 && /is learning attack: 20 weeks to go\. 7 weeks towards midfield discarded\./.test(H.toast()), 'Yes: the seven weeks are gone, attack starts from nothing, and the message says both');
    await H.click('[data-a="retrain"][data-to="MID"]'); ok(!H.has('.ask') && u.retrain === 'MID' && /12 weeks to go/.test(H.toast()), 'with no week done there is nothing to lose, so a change of mind is not questioned; midfield starts from nothing again');
    for (let i = 0; i < 1; i++) E.retrainWeek(st, u); A.render(); await H.click('[data-a="retrain"][data-to="FWD"]'); ok(/has done 1 week towards midfield\. It will be lost for good/.test(panel(H)) && H.d.querySelector('[data-a="retrainyes"]').textContent === 'Discard 1 week, learn attack', 'one week is worded as one week'); await H.click('[data-a="retrainno"]');

    // ---- 7 and 8. completion, and replacing a learned position ----
    let n = 0; while (!d.pos2 && n < 30){ d.ban = 9; d.fitness = 100; d.injury = 0; E.advanceWeek(st); unsack(st); n++; }
    A.go('home'); await H.sleep(40);
    ok(n === 11 && d.pos2 === 'MID' && !d.learn && !('priority' in u) && !('retrain' in u), 'eleven more weeks finish the course: the position is his, and the place is empty');
    ok(new RegExp(`${d.name} can now play in midfield\\. His place with the coach is free\\.`).test(H.text()), 'the club news says so on Home');
    await H.click('[data-nav="squad"]'); ok(/No priority player/.test(panel(H)) && /Nobody\. One player can have extra coaching/.test(panel(H)) && E.priorityOf(st, u) === null && E.coachedOf(st, u) === null, 'nobody has been put in the place for the manager: no extra coaching, no new course');
    S.pid = d.id; S.from = 'squad'; A.go('player'); await H.sleep(30); ok(/Position\s*DEF and MID, learned \(95% of his skill there\)/.test(H.text()), 'his own page shows both positions and what the second is worth');
    await H.click(`[data-a="priority"][data-id="${d.id}"]`); A.go('squad'); await H.sleep(30);
    ok(new RegExp(`${d.name} DEF, and MID learned, 26\\.`).test(panel(H)), 'the card names both positions');
    await H.click('[data-a="primode"][data-m="learn"]'); const o2 = q(H, '[data-a="retrain"]'); ok(o2.length === 1 && o2[0].dataset.to === 'FWD' && /He can already play in midfield; a player keeps one learned position\./.test(panel(H)), 'he can still learn attack, and the card says a player keeps one learned position');
    const s1 = snap(); await H.click('[data-a="retrain"][data-to="FWD"]'); const at2 = H.d.querySelector('.ask').textContent.replace(/\s+/g, ' ');
    ok(snap() === s1 && /This replaces a position\. He can play in midfield now, at 95%\. A player keeps one learned position, so when this course is finished attack will replace midfield\. Until then midfield stays his\./.test(at2) && H.d.querySelector('[data-a="retrainyes"]').textContent === 'Yes, learn attack', 'starting it asks first and names the position that will be replaced: ' + at2.slice(0, 80));
    await H.click('[data-a="retrainno"]'); ok(snap() === s1, 'No: nothing changed');
    await H.click('[data-a="retrain"][data-to="FWD"]'); await H.click('[data-a="retrainyes"]'); ok(u.retrain === 'FWD' && d.pos2 === 'MID' && E.slotWorth(d, 'MID') === 0.95 && E.slotWorth(d, 'FWD') === 0.7, 'Yes: he is learning attack, and midfield is still his at 95%');
    ok(/Attack will then replace midfield, which stays his until then\./.test(panel(H)), 'and the card keeps saying what will happen');
    for (let i = 0; i < 6; i++) E.retrainWeek(st, u); A.render(); await H.click('[data-a="nopriority"]'); await H.click('[data-a="trainpick"]'); await H.click(`[data-a="priority"][data-id="${d.id}"]`); await H.click('[data-a="primode"][data-m="learn"]'); await H.click('[data-a="retrain"][data-to="FWD"]');
    ok(!H.has('.ask') && u.retrain === 'FWD' && d.learn.w === 6, 'resuming that course later is not questioned a second time: it was agreed when it began');
    n = 0; while (d.pos2 !== 'FWD' && n < 40){ d.ban = 9; d.fitness = 100; d.injury = 0; E.advanceWeek(st); unsack(st); n++; } A.go('home'); await H.sleep(40);
    ok(n === 14 && d.pos2 === 'FWD' && E.slotWorth(d, 'FWD') === 0.9 && E.slotWorth(d, 'MID') === 0.85 && new RegExp(`${d.name} can now play in attack \\(and no longer in midfield\\)\\. His place with the coach is free\\.`).test(H.text()) && !('priority' in u), 'fourteen more weeks: attack replaces midfield, the news says which was lost, and the place is empty again');

    // ---- 9. the squad list ----
    d.pos2 = 'MID'; f.pos2 = 'DEF'; u.formation = '4-5-1'; S.xiMode = 'league';
    const best = (pos, k, not) => sq().filter(p => p.pos === pos && p.injury === 0 && !(p.ban > 0) && p !== not).sort((a, b) => b.skill - a.skill).slice(0, k); for (const p of sq()){ p.injury = 0; p.ban = 0; }
    st.userSel = [gk, ...best('DEF', 4, d), d, ...best('MID', 4), ...best('FWD', 1, f)].map(p => p.id); await H.click('[data-nav="home"]'); await H.click('[data-nav="squad"]');
    const cell = p => H.d.querySelector(`tr[data-a="toggle"][data-id="${p.id}"] td.ps`), xi = E.buildXI(st, u, st.userSel, u.formation), slot = p => (xi.find(x => x.p === p) || {}).slot;
    ok(cell(d).textContent === 'DEFMID' && cell(d).querySelector('.p2').textContent === 'MID' && cell(f).querySelector('.p2').textContent === 'DEF' && q(H, 'tr[data-a="toggle"] td.ps .p2').length === 2, 'a learned position is shown under his own, for the two players who have one and nobody else');
    ok(slot(d) === 'MID' && /MID 95%/.test(row(H, d)) && H.d.querySelector(`tr[data-id="${d.id}"] .in2`).textContent === 'MID 95%' && !H.d.querySelector(`tr[data-id="${d.id}"] .mark`.replace('.mark', 'td.wrap > .mark')), 'picked as a fifth defender in 4-5-1 the game plays him in midfield, and the mark says MID 95%, not the out-of-position mark');
    ok(/A position a player has learned is shown under his own\. When the game plays him in it the mark says so, with the share of his skill he plays at: 95% in a neighbouring position, 90% in a distant one\./.test(H.text()), 'the line under the list explains it');
    const str1 = E.teamStrength(xi).mid; delete d.pos2; const str0 = E.teamStrength(E.buildXI(st, u, st.userSel, u.formation)).mid; A.render();
    ok(/@MID/.test(row(H, d)) && !H.d.querySelector(`tr[data-id="${d.id}"] .in2`) && str1 > str0, 'the same man without it carries the old mark exactly, @MID, and the midfield is the weaker'); d.pos2 = 'MID';
    ok(/The game places the players you pick: if you pick more for a line than the formation has places, the most skilful stay there and the others fill the gaps, where a learned position counts\./.test(H.text()), 'and how the game places the players picked');
    // the placing rule the line describes, which this slice does not change: a retrained man who is among the best of his own line stays in it
    { const keep = d.skill; d.skill = 99; A.render(); const x3 = E.buildXI(st, u, st.userSel, u.formation), moved = x3.find(x => x.slot === 'MID' && x.p.pos === 'DEF');
      ok((x3.find(x => x.p === d) || {}).slot === 'DEF' && moved && moved.p !== d && !H.d.querySelector(`tr[data-id="${d.id}"] .in2`) && /@MID/.test(row(H, moved.p)), 'made the best defender, he keeps his place in defence and the least skilful of the five is moved to midfield, with the old mark'); d.skill = keep; A.render(); }
    u.formation = '5-4-1'; st.userSel = [gk, ...best('DEF', 4), ...best('MID', 4), ...best('FWD', 1, f), f].map(p => p.id); A.render(); const xi2 = E.buildXI(st, u, st.userSel, u.formation);
    ok((xi2.find(x => x.p === f) || {}).slot === 'DEF' && H.d.querySelector(`tr[data-id="${f.id}"] .in2`).textContent === 'DEF 90%', 'an attacker who has learned defence, played there, is marked DEF 90%: the distant position');
    await H.click('[data-a="autopick"]'); ok(q(H, 'tr[data-a="toggle"]').length === sq().length && !H.errors.length, 'Pick the best XI still works as it did');
    u.formation = '4-4-2'; A.render();

    // ---- 10. the three ways of showing it ----
    const pv = H.d.querySelector('.pv'); ok(pv && /Preview only\. Three ways to show a second position, for review/.test(pv.textContent) && q(H, '[data-a="pos2style"]').length === 3 && q(H, '[data-a="pos2style"].on')[0].dataset.k === 'A', 'a development build offers the three ways under the squad list, the first chosen');
    ok(q(H, '.pv td.ps').filter((x, i) => i % 2 === 1).map(x => x.textContent).join('|') === 'DEFMID|DEF/MID|DEFMID 63' && q(H, '.pv .in2').every(x => x.textContent === 'MID 95%'), 'with an example of each: under, beside, and under with his skill there; the same mark in all three');
    await H.click('[data-a="pos2style"][data-k="B"]'); ok(cell(d).textContent === 'DEF/MID' && cell(d).querySelector('.p2.inl') && /shown after his own\./.test(H.text()), 'B: both on one line');
    await H.click('[data-a="pos2style"][data-k="C"]'); ok(cell(d).textContent === 'DEFMID ' + Math.round(d.skill*0.95) && cell(f).textContent === 'FWDDEF ' + Math.round(f.skill*0.9) && /shown under his own, with his skill there\./.test(H.text()), 'C: under his own with his skill there (95% and 90% of it)');
    await H.click('[data-a="pos2style"][data-k="A"]'); ok(cell(d).textContent === 'DEFMID' && !('pos2Style' in st) && !JSON.stringify(st).includes('pos2Style'), 'A again; the choice is not part of the game and is saved nowhere');
    { const src = fs.readFileSync(path.join(__dirname, 'soccer-manager-91.html'), 'utf8'), ver = /const APP_VERSION = '([^']+)'/.exec(src)[1], tmp = path.join(os.tmpdir(), 'sm91-release-label-' + process.pid + '.html'); fs.writeFileSync(tmp, src.replace(`const APP_VERSION = '${ver}'`, `const APP_VERSION = '${ver.replace(/-.*/, '')}'`));
      const R = boot({ file: tmp }); await R.start(['John']); const g = await seeded(R, 19911127, 50), RA = R.app(), ru = g.clubs[g.userClub], rd = RA.E.squadOf(g, ru).find(p => p.pos === 'DEF'); rd.pos2 = 'MID'; RA.S.pos2Style = 'C'; await R.click('[data-nav="squad"]');
      ok(/-/.test(ver) && !/-/.test(RA.version) && !R.has('.pv') && !R.has('[data-a="pos2style"]') && R.d.querySelector(`tr[data-id="${rd.id}"] td.ps`).textContent === 'DEFMID', 'a build with a release name has no chooser and shows the first way, whatever is asked of it'); fs.unlinkSync(tmp); R.w.close(); }

    // ---- 11. a goalkeeper, and what a screen reader is given ----
    E.setPriority(st, gk.id); A.render(); ok(u.priority === gk.id && !H.has('[data-a="primode"]') && !H.has('[data-a="retrain"]') && E.retrainInfo(st, u, gk).options.length === 0, 'a goalkeeper in the place has extra coaching only: no second use is offered');
    E.setPriority(st, d.id); A.render(); ok(q(H, '.tplan [role="group"]').every(g => H.d.getElementById(g.getAttribute('aria-labelledby'))) && H.d.querySelector('.pmode').getAttribute('aria-labelledby') === 'tlab-pri' && H.d.getElementById('tlab-pri').textContent === 'Priority player', 'every group on the card has its name');
    const old = sq().filter(p => p.pos === 'MID').sort((a, b) => b.age - a.age)[0]; old.age = 31; old.fitness = 100; old.injury = 0; delete old.pos2; E.setPriority(st, old.id); A.render();
    ok(/Training does not raise a player's skill from the age of 28, so extra coaching does nothing for him\. He can still learn a second position\./.test(panel(H)) && E.retrainWeeks(u, old, 'DEF') === 15, 'a player of 31: extra coaching does nothing, and the card says he can still learn a position (15 weeks for a neighbouring one)');
    ok(H.errors.length === 0, 'no errors on the page: ' + H.errors.slice(0, 2).join(' | '));
    console.log(`one manager: the two uses, progress through ${weeks + 25} real weeks, pauses, both confirmations, completion, the squad list and the three ways of showing it`);
    H.w.close();
  }

  // ---- 11b. a phone-width screen: one line until it is opened ----
  {
    const H = boot({ pre: w => { Object.defineProperty(w, 'innerWidth', { value: 360, configurable: true }); } }); await H.start(['John']); const st = await seeded(H, 19911127, 50); const A = H.app(), E = A.E, u = st.clubs[st.userClub];
    const d = E.squadOf(st, u).find(p => p.pos === 'DEF'); d.age = 26; d.fitness = 100; d.injury = 0; E.setRetrain(st, d.id, 'MID'); for (let i = 0; i < 3; i++) E.retrainWeek(st, u);
    await H.click('[data-nav="squad"]'); ok(!H.has('[data-a="primode"]') && new RegExp(`Priority player: ${d.name}, learning midfield \\(9 weeks to go\\)\\.`).test(panel(H)), 'shut, the card is one line and says who is learning what and how long is left');
    await H.click('[data-a="trainopen"]'); ok(H.has('[data-a="primode"]') && /Learning midfield\. 3 weeks done, 9 weeks to go\./.test(panel(H)) && H.has('.lbar'), 'opened, it is the same card');
    H.w.close(); console.log('a phone-width screen: one line until it is opened');
  }

  // ---- 12. hot-seat ----
  {
    const H = boot(); await H.start(['Ann', 'Bob']); await H.sleep(60); const A = H.app(), E = A.E, S = A.S, st = S.state; const [ca, cb] = st.managers.map(m => m.userClub);
    const ua = st.clubs[st.userClub]; ok(st.userClub === ca, 'Ann is first'); const da = E.squadOf(st, ua).find(p => p.pos === 'DEF'); da.age = 26; da.fitness = 100; da.injury = 0;
    A.go('squad'); await H.sleep(30); if (!H.has('[data-a="trainpick"]')) await H.click('[data-a="trainopen"]'); await H.click('[data-a="trainpick"]'); await H.click(`[data-a="priority"][data-id="${da.id}"]`); await H.click('[data-a="primode"][data-m="learn"]'); await H.click('[data-a="retrain"][data-to="MID"]');
    ok(st.clubs[ca].retrain === 'MID' && st.clubs[ca].priority === da.id && !('retrain' in st.clubs[cb]) && !('priority' in st.clubs[cb]), 'Ann\'s course is on her club and not on Bob\'s');
    E.withManager(st, 1, s => { A.go('squad'); }); await H.sleep(30);
    const asBob = E.withManager(st, 1, s => { A.render(); return { t: panel(H), has: H.has('[data-a="primode"]'), tried: E.setRetrain(s, da.id, 'FWD') }; });
    ok(/No priority player/.test(asBob.t) && !/learning/.test(asBob.t) && !asBob.has && asBob.tried === false && st.clubs[ca].retrain === 'MID', 'Bob\'s card shows no priority player and no course, and he cannot change Ann\'s');
    A.render(); ok(/learning midfield/.test(panel(H)), 'Ann\'s still shows hers');
    H.w.close(); console.log('hot-seat: each manager sees and sets his own course only');
  }

  // ---- 13. the 1.8.0 rules switch ----
  {
    const H = boot({ url: 'http://localhost/?rules=1.8' }); await H.start(['John']); const st = await seeded(H, 19911127, 50); const A = H.app(), E = A.E, u = st.clubs[st.userClub];
    const d = E.squadOf(st, u).find(p => p.pos === 'DEF'); d.pos2 = 'MID'; d.learn = { to: 'FWD', done: 3, w: 3 }; u.priority = d.id; u.retrain = 'FWD';
    await H.click('[data-nav="squad"]'); ok(!H.has('.tplan') && !H.has('td.ps .p2') && !H.has('.in2') && !H.has('.pv') && !H.has('[data-a="primode"]') && !/learned/.test(H.text()), 'with the 1.8.0 rules nothing of retraining is on the Squad screen, even with a second position and a course written into the game');
    A.S.pid = d.id; A.S.from = 'squad'; A.go('player'); await H.sleep(30); ok(/Position\s*DEF\s*Skill/.test(H.text().replace(/\s+/g, ' ')) && !/learned|Learning/.test(H.text()), 'nor on his page');
    await H.click('[data-a="back"]'); await H.click('[data-a="help"]').catch(() => {}); A.go('help'); await H.sleep(30); ok(!/Learning a second position/.test(H.text()), 'nor in Help');
    H.w.close();
    const H2 = boot(); await H2.start(['John']); await seeded(H2, 19911127, 50); H2.app().go('help'); await H2.sleep(30); const t = H2.text();
    ok(/Learning a second position/.test(t) && /at 95% of his skill in a neighbouring position or 90% in a distant one, against 85% and 70% for a player who has not learned it/.test(t) && /Choosing a different position for him discards them, and the game asks first/.test(t) && /the place is left empty for you to decide/.test(t), 'without the switch, Help explains it: the weeks, the two shares, pausing against changing, the questions, and the empty place');
    H2.w.close(); console.log('the 1.8.0 rules switch hides all of it; Help explains it otherwise');
  }

  console.log(fails? `RETRAINING SCREENS FAILED (${fails} of ${checks})` : `RETRAINING SCREENS OK (${checks} checks)`);
  process.exit(fails? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(1); });
