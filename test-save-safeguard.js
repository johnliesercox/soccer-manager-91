'use strict';
// The failed-save safeguard (approved by John on 29 November 2026; narrowly scoped, no rewrite of the save system).
//
// Before it, when the browser would not take a save (its storage full, or switched off) the game kept the save in memory and said
// nothing: the autosave failed in silence and a named save answered "Saved." The game was then lost when the page closed.
//
// What this suite holds the game to, with the browser's storage made to fail in the ways it really fails:
//   1. While storage works nothing is different: no warning anywhere, a named save says "Saved." and is listed.
//   2. When the autosave fails every screen says so, in words, until a save succeeds again; and it is true: the page opened again
//      has the game as it was last really saved.
//   3. A named save that fails is never reported as saved: it says "Not saved.", it is not listed, nothing of it is left in storage,
//      and no older save is given up for it. The same when only the list of saves cannot be written.
//   4. When storage takes saves again the warning goes.
//   5. A browser that keeps nothing at all says so on the title screen, and the game can still be played.
//   6. Export and import: the file holds exactly what a saved game holds; it loads back to the same game, with one manager or
//      several; a wrong file, a damaged file and a file from a newer version are each refused in words and change nothing; saves
//      from older versions of the game load from a file as they do from storage.
const { boot } = require('./harness.js');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
// A browser storage that can be made to refuse. The page's own calls (getItem, setItem, removeItem) go to a plain map held here, so a
// test can fill it with eight whole games (the harness's own storage is too small for that) and can make it refuse as a real one does:
// mode 'ok'; 'full' (refuses anything longer than box.room, with the browser's own QuotaExceededError); 'off' (refuses everything);
// or a function of the key and the value.
const rigged = (box) => w => { const P = w.Storage.prototype; box.map = box.map || {};
  P.getItem = function(k){ return Object.prototype.hasOwnProperty.call(box.map, k)? box.map[k] : null; };
  P.removeItem = function(k){ delete box.map[k]; };
  P.setItem = function(k, v){ const m = box.mode || 'ok'; const refuse = m === 'off' || (m === 'full' && String(v).length > (box.room || 0)) || (typeof m === 'function' && m(k, v));
    if (refuse){ box.refused = (box.refused || 0) + 1; throw new w.DOMException('The quota has been exceeded.', 'QuotaExceededError'); } box.map[k] = String(v); }; };
const warn = H => { const e = H.d.querySelector('.savewarn'); return e? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
let BOX = null;   // the storage of the page in hand
const keys = () => Object.keys(BOX.map);
const slotKeys = () => keys().filter(k => k.startsWith('sm91-slot-'));
const index = () => JSON.parse(BOX.map['sm91-slots'] || '[]');
const fileOf = (w, text, name = 'game.sm91') => { const f = { name, text: async () => text }; return f; };

(async () => {
  // ---- 1. while storage works, nothing is different ----
  { const box = BOX = { mode: 'ok' }; const H = boot({ pre: rigged(box) }); await H.start(['John']); const A = H.app(), S = A.S;
    let seen = 0; for (const nav of ['squad', 'transfers', 'table', 'club', 'home']){ await H.click(`[data-nav="${nav}"]`); if (warn(H)) seen++; }
    await H.playWeek(); await H.settle(); if (warn(H)) seen++;
    ok(seen === 0 && !S.saveFailed && !S.storageOff, 'storage working: no warning on any screen, before or after a week is played');
    ok((BOX.map['sm91-save'] === undefined? null : BOX.map['sm91-save']) !== null, 'and the game in progress is in the browser\'s storage');
    A.go('home'); await H.sleep(30); await H.click('[data-nav="home"]'); await H.click('[data-a="saves"]', 80);
    ok(/Keep a copy outside the browser/.test(H.text()) && H.has('[data-a="exportgame"]') && H.has('[data-a="importgame"]') && H.has('#importfile'), 'the Saved games screen offers to export this game to a file and to load a game from a file');
    await H.click('[data-a="saveslot"]', 120);
    ok(H.toast() === 'Saved.' && index().length === 1 && slotKeys().length === 1 && !warn(H) && /Load/.test(H.text()), 'a named save says "Saved.", is listed, and is in storage');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 2 to 4. storage fills up during a game ----
  { const box = BOX = { mode: 'ok' }; const H = boot({ pre: rigged(box) }); await H.start(['John']); const A = H.app(), S = A.S, E = A.E;
    await H.playWeek(); await H.settle(); A.go('home'); await H.sleep(30);
    await H.click('[data-nav="home"]'); await H.click('[data-a="saves"]', 80); await H.click('[data-a="saveslot"]', 120);
    const goodWeek = S.state.week, savedText = (BOX.map['sm91-save'] === undefined? null : BOX.map['sm91-save']), goodSlots = slotKeys().slice();
    ok(index().length === 1 && !warn(H), 'a week played and one named save made while storage works');
    // now the browser refuses
    box.mode = 'off'; await H.click('[data-a="back"]', 40); A.go('home'); await H.sleep(30);
    await H.playWeek(); await H.settle(); A.go('home'); await H.sleep(40);
    ok(S.state.week === goodWeek + 1 && S.saveFailed === true, 'storage now refuses: the next week is played and the game knows its save failed');
    ok((BOX.map['sm91-save'] === undefined? null : BOX.map['sm91-save']) === savedText, 'what is in storage is still the game as it was last really saved');
    const words = warn(H); ok(/This game is not being saved\./.test(words) && /storage is full or switched off/.test(words) && /lost when this page closes/.test(words), 'Home says so in words: "' + words.slice(0, 120) + '"');
    ok(H.d.querySelector('.savewarn').getAttribute('role') === 'alert' && H.has('.savewarn [data-a="exportgame"]') && H.has('.savewarn [data-a="saves"]'), 'the warning is announced to a screen reader and carries the way out: export to a file, and the saved games');
    let on = 0; const screens = ['squad', 'transfers', 'table', 'club', 'home']; for (const nav of screens){ await H.click(`[data-nav="${nav}"]`); if (/This game is not being saved\./.test(warn(H))) on++; }
    ok(on === screens.length, `the warning is on every one of the main screens (${on} of ${screens.length})`);
    // a named save now
    await H.click('[data-nav="home"]'); await H.click('[data-a="saves"]', 80); const before = JSON.stringify(index());
    await H.click('[data-a="saveslot"]', 150);
    ok(H.toast() === 'Not saved.' && H.toast() !== 'Saved.', 'a named save that the browser refuses says "Not saved." and never "Saved."');
    ok(/Not saved\./.test(H.text()) && /export this game to a file/i.test(H.text()), 'and the Saved games screen says why and what to do');
    ok(JSON.stringify(index()) === before && index().length === 1 && JSON.stringify(slotKeys()) === JSON.stringify(goodSlots), 'it is not listed, nothing of it is left in storage, and the earlier save is untouched');
    ok(S.slots.length === 1 && H.d.querySelectorAll('[data-a="loadslot"]').length === 1, 'the screen lists only the save that really exists');
    // it is true: open the page again on the same storage
    const H2 = boot({ pre: rigged({ mode: 'ok', map: Object.assign({}, box.map) }) }); await H2.sleep(150);
    ok(H2.app().S.state && H2.app().S.state.week === goodWeek, `opened again, the game is at week ${goodWeek}: the week played while storage refused really was not kept (so the warning was true)`);
    // storage takes saves again
    box.mode = 'ok'; await H.click('[data-a="back"]', 40); A.go('home'); await H.sleep(30); await H.click('[data-nav="squad"]'); await H.click('[data-nav="home"]');
    await H.click('[data-a="saves"]', 80); await H.click('[data-a="saveslot"]', 150);
    ok(H.toast() === 'Saved.' && index().length === 2 && !/Not saved\./.test(H.text()), 'storage works again: a named save says "Saved." and is listed');
    await A.save(); await H.sleep(30); A.go('home'); await H.sleep(30);
    ok(!S.saveFailed && !warn(H) && JSON.parse((BOX.map['sm91-save'] === undefined? null : BOX.map['sm91-save'])).week === S.state.week, 'and once the game in progress is saved again the warning goes');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }

  // ---- 3 again: a full storage, eight saves, and the list that cannot be written ----
  { const box = BOX = { mode: 'ok' }; const H = boot({ pre: rigged(box) }); await H.start(['John']); const A = H.app(), S = A.S;
    for (let i = 0; i < 8; i++){ const r = await A.saveSlot('Save ' + (i + 1)); await H.sleep(3); if (!r) break; }
    ok(index().length === 8 && slotKeys().length === 8, 'eight named saves made');
    const names = index().map(s => s.name).join('|');
    box.mode = 'full'; box.room = 2000;   // room for small things, none for a game
    const r9 = await A.saveSlot('Ninth');
    ok(r9 === null && index().length === 8 && slotKeys().length === 8 && index().map(s => s.name).join('|') === names, 'storage full with eight saves: the ninth is refused, and the oldest is NOT dropped to make room for a save that failed');
    box.mode = (k) => k === 'sm91-slots';   // the game itself fits, the list of saves does not
    const r10 = await A.saveSlot('Tenth');
    ok(r10 === null && slotKeys().length === 8 && index().map(s => s.name).join('|') === names, 'when only the list of saves cannot be written the save is taken out again and not reported: the list and the saves still agree');
    box.mode = 'ok'; const r11 = await A.saveSlot('Eleventh');
    ok(r11 && r11.length === 8 && r11[0].name === 'Eleventh' && slotKeys().length === 8 && !index().some(s => s.name === 'Save 1'), 'when storage works again the next save is kept and, as before, the oldest of nine is dropped'); }

  // ---- 5. a browser that keeps nothing at all ----
  { const box = BOX = { mode: 'off' }; const H = boot({ pre: rigged(box) }); await H.sleep(150); const A = H.app(), S = A.S;
    ok(S.storageOff === true && /This browser is not keeping saved games\./.test(H.text()) && /export your game to a file/.test(H.text()), 'storage switched off: the title screen says this browser is not keeping saved games, and how to keep one');
    ok(H.has('[data-a="saves"]') && /Load a game from a file/.test(H.text()), 'and offers to load a game from a file');
    await H.start(['John']); ok(S.state && S.saveFailed === true && /This game is not being saved\./.test(warn(H)), 'a game can be started and played, and it says it is not being saved');
    await H.playWeek(); await H.settle(); A.go('home'); await H.sleep(30); ok(S.state.week >= 2 && /not being saved/.test(warn(H)) && keys().filter(k => k === 'sm91-save').length === 0, 'a week is played; nothing reached storage; the warning stands');
    ok(H.errors.length === 0, 'no page errors (' + H.errors.slice(0, 2).join(' | ') + ')'); }
  { const H = boot(); await H.sleep(150); ok(!H.app().S.storageOff && !/not keeping saved games/.test(H.text()) && /Load a game from a file/.test(H.text()), 'an ordinary browser with no saves: no such line; the title offers to load a game from a file'); }

  // ---- 6. export and import ----
  { const made = []; const H = boot({ pre: w => { w.URL.createObjectURL = b => { made.push(b); return 'blob:made'; }; w.URL.revokeObjectURL = () => {}; } });
    await H.start(['Ann', 'Bob', 'Cy']); const A = H.app(), S = A.S, E = A.E;
    for (let w = 0; w < 3; w++) E.advanceWeek(S.state); A.go('home'); await H.sleep(30);
    const clicked = []; const realCreate = H.d.createElement.bind(H.d); H.d.createElement = t => { const el = realCreate(t); if (t === 'a') el.click = () => clicked.push({ href: el.href, download: el.download }); return el; };
    const name = await A.exportGame(); H.d.createElement = realCreate;
    ok(name && /^soccer-manager-91-[a-z0-9-]+-season-1-week-4\.sm91$/.test(name) && clicked.length === 1 && clicked[0].download === name && made.length === 1, `export hands the browser one file to download, named for the club, season and week (${name})`);
    const blobText = await new Promise(res => { const fr = new H.w.FileReader(); fr.onload = () => res(fr.result); fr.readAsText(made[0]); });
    const want = JSON.stringify(Object.assign({}, JSON.parse(JSON.stringify(S.state)), { lastResults: null, lastWeek: null }));
    const inFile = JSON.parse(blobText.startsWith('gz:')? 'null' : blobText);
    ok(inFile && inFile.v === E.SAVE_VERSION && inFile.managers.length === 3 && inFile.week === S.state.week && Object.keys(inFile.players).length === Object.keys(S.state.players).length && inFile.reports !== undefined, 'the file holds the whole game as a saved game holds it: format 4, every manager, every player, the match reports');
    // bring it back in a fresh browser
    const H3 = boot(); await H3.sleep(150); const B = H3.app(); ok(!B.S.state, 'a fresh browser has no game');
    const err = await B.importGame(fileOf(H3.w, blobText)); await H3.sleep(60);
    const strip = s => JSON.stringify(s, (k, v) => k === 'lastResults' || k === 'lastWeek' || k === 'app' || k === 'v'? undefined : k === 'xi'? null : v);
    const asSaved = () => E.restore(JSON.parse(JSON.stringify(Object.assign({}, S.state, { lastResults: null, lastWeek: null }))));   // what loading a save of the original gives
    ok(err === null && B.S.state && strip(B.S.state) === strip(asSaved()), 'loaded from the file it is the same game, field for field, that loading a save of it gives, with all three managers');
    ok(B.S.hasSave && H3.w.localStorage.getItem('sm91-save') !== null && !B.S.saveFailed, 'and it is saved in the new browser as the game in progress');
    const a2 = asSaved(), b2 = JSON.parse(JSON.stringify(B.S.state)); E.seedRng(77); const ra = E.advanceWeek(a2).length; B.E.restore(b2); B.E.seedRng(77); const rb = B.E.advanceWeek(b2).length;
    ok(ra === rb && strip(a2) === strip(b2), 'played on a week with the same luck, the original and the copy stay the same game');
    // files that must be refused, in words, changing nothing
    const keep = strip(B.S.state), refuse = async (what, text, re) => { const e = await B.importGame(fileOf(H3.w, text)); ok(typeof e === 'string' && re.test(e) && strip(B.S.state) === keep, `${what} is refused in words ("${e}") and the game in hand is untouched`); };
    await refuse('a file that is not a saved game', 'hello', /not a Soccer Manager '91 saved game/);
    await refuse('some other JSON', JSON.stringify({ players: 3 }), /not a Soccer Manager '91 saved game/);
    // (Changed at Q-d2, 23 December 2026: both were answered "not a Soccer Manager '91 saved game". John asked that a damaged game be told apart
    // from other things (Q54, Q55, MATCHDAY-STAGE-Q-D2-REVIEW.md, section 2). They are refused as before, with nothing changed; the words are truer.)
    await refuse('a damaged packed file', 'gz:AAAA!!not-base64', /damaged saved game/);
    await refuse('an empty file', '', /That file is empty/);
    await refuse('a game saved by a newer version', JSON.stringify(Object.assign({}, inFile, { v: E.SAVE_VERSION + 1 })), /newer version/);
    { const e = await B.importGame({ name: 'x', text: async () => { throw new Error('no'); } }); ok(e === 'That file could not be read.' && strip(B.S.state) === keep, 'a file the browser cannot read is refused in words'); }
    // through the screen: the chooser, a bad file and a good one
    B.go('title'); await H3.sleep(30); await H3.click('[data-a="saves"]', 80);
    const choose = async text => { const input = H3.d.querySelector('#importfile'); Object.defineProperty(input, 'files', { value: [fileOf(H3.w, text)], configurable: true }); input.dispatchEvent(new H3.w.Event('change', { bubbles: true })); await H3.sleep(120); };
    await choose('nonsense'); ok(/not a Soccer Manager '91 saved game/.test(H3.text()) && H3.d.querySelector('p.savewarn[role="alert"]'), 'on the screen, a wrong file is answered with the reason, as an alert');
    B.S.state.week = 1; await choose(blobText); ok(B.S.state.week === S.state.week && H3.toast() === 'Loaded from the file.' && B.S.screen !== 'saves', 'and a good file is loaded and the game goes on from it');
    // older games load from a file as they do from storage
    for (const [label, file] of [['the training milestone', './legacy/engine.training5.js'], ['1.8.0', './legacy/engine.v180.js'], ['1.7.1', './legacy/engine.v171.js']]){ const Old = require(file); const g = Old.newGame({ seed: 5, userClub: 20 }); for (let w = 0; w < 6; w++) Old.advanceWeek(g);
      const e = await B.importGame(fileOf(H3.w, JSON.stringify(Object.assign({}, g, { lastResults: null, lastWeek: null, v: Old.SAVE_VERSION })))); ok(e === null && B.S.state.week === g.week && !B.S.state.reports && Object.values(B.S.state.players).every(p => !p.perf), `a game from ${label} loads from a file, with nothing invented for the matches it had played`); }
    // export where the browser cannot make a file: said, not hidden
    const H4 = boot({ pre: w => { w.URL.createObjectURL = () => { throw new Error('no'); }; } }); await H4.start(['John']); const n4 = await H4.app().exportGame(); ok(n4 === null, 'where the browser cannot make a file, export answers that it could not');
    await H4.click('[data-nav="home"]'); await H4.click('[data-a="saves"]', 80); await H4.click('[data-a="exportgame"]', 80); ok(/This browser would not make the file\./.test(H4.text()), 'and the screen says so');
    ok(H.errors.length === 0 && H3.errors.length === 0, 'no page errors (' + H.errors.concat(H3.errors).slice(0, 2).join(' | ') + ')'); }

  console.log(`${checks} checks, ${fails} failures`);
  console.log(fails? 'SAVE SAFEGUARD TESTS FAILED' : 'SAVE SAFEGUARD TESTS OK');
  process.exit(fails? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
