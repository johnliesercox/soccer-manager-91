'use strict';
// Milestone 4 (the matchday experience): the safeguard for its presentation-only stages.
//
// John's rule (30 November 2026): for a presentation-only change "the existing match results, scorers, cards, injuries, statistics,
// saved-game outcomes and random-number sequence should remain unchanged". The strongest proof of that is not a comparison of
// results but that the engine is the same file: this suite holds engine.js, byte for byte, to the approved Milestone 3 checkpoint
// (commit 747543d), whose fingerprints are in tools/reference/milestone-3-fingerprints.json.
//
// It also holds each stage to what that stage said it would touch:
//   STAGE A1 (interface wording, the feedback button, menu defaults, manager separation): the engine, EVERY module of the match
//   viewer and all the painted art are untouched.
//   STAGE A2 (the stadium corners, three script defects, the goalkeeper's cut-off head, foot slip, names): the engine is untouched;
//   seven modules of the viewer and the listed art are changed, and every other module and every other art file is held.
//   STAGE R, the two corrections John approved on 3 December 2026 (striped and hooped shirts; the head guard on the painted
//   players): the engine is untouched; one module of the viewer (already on the list) and the listed art are changed.
//   STAGE R, the Blender player library (John adopted option D on 3 December 2026 and approved model D2 the same day): the
//   engine is untouched; the library is a NEW style folder (D) beside the painted one, which is held file by file as before;
//   one new module of the viewer (iso-moves.js) and two already on the list draw it, and only when a build carries style D.
// A later stage that means to change the viewer or the art edits the STAGE lists below and says why in its report; a stage that
// means to change the engine (only stage B's record of penalties and free kicks is approved to) replaces the engine check with the
// whole-game identity test, as Milestone 3 did. Nothing here is to be re-recorded simply because it fails.
//   STAGE B1 (the record of penalties, direct free kicks and the shoot-out; John, 4 December 2026): the ENGINE is changed, as
//   foreseen above, and is held by test-setpieces.js against the kept Milestone 3 engine. No module of the viewer and no art.
//   STAGE B2 (fouls and direct free kicks in the match viewer; John, 5 December 2026, 09:48): the engine is NOT changed (it is
//   B1's, held as above). Eight more modules of the viewer are changed, each listed below with what for; five already on the
//   list (timeline, scene, iso-moves, iso-actors, matchday-ui) are changed again. The painted art is not touched; the Blender
//   library (style D) gains its free-kick and parry pictures, under the same lock.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const md5 = f => crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, f))).digest('hex');
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/milestone-3-fingerprints.json'), 'utf8'));
const walk = d => fs.readdirSync(path.join(__dirname, d), { withFileTypes: true }).flatMap(e => e.isDirectory()? walk(d + '/' + e.name) : [d + '/' + e.name]);

// what the stages so far were approved to change, by John, in the match viewer and the art
const VIEWER_CHANGED = [        // paths under src/matchday/ that a stage has deliberately changed, each with its stage
  'src/matchday/timeline.js',                 // A2: the three cures of the script (a corner never taken, a goal kick lost as it is placed, a corner taker who cannot reach the flag); B3: the record's penalties staged (the foul in the area, the award, the kick)
  'src/matchday/scene.js',                    // A2: who a picture may name (the man on the ball, the scorer); B3: a penalty's windows (the award, the gathering, the placing, the wait, the run-up) and its framing
  'src/matchday/matchday-ui.js',              // A2: the Names setting and its button; B3: a penalty's sound, and the penalty review
  'src/matchday/iso-moves.js',                // Stage R, the Blender library (3 Dec): NEW. The skeletons of its walk, run and sprint start and which picture a moving man is shown in; unused unless the drawn style has its own library
  'src/matchday/iso-assets.js',               // A2: a corner fan's crowd mask; closeout: every stand's, and the rise mask of each section; Stage R correction 1 (3 Dec): the shirt-pattern layer is read at the scale its sheet's manifest gives; the Blender library (3 Dec): a style's own library sheet is asked first, two styles that hold the same sheets share one copy, and a style with a library keeps more of its (smaller) pictures and makes at most so many new ones in a drawn frame (checkpoint 2, 4 Dec)
  'src/matchday/renderers/iso-actors.js',     // A2: the legs keep a cadence (the foot-slip cure); the Blender library (3 Dec): a style with its own walk, run and sprint start is drawn in them; checkpoint 2 (4 Dec): the game's own choice of pose is poseBase, unchanged, and a style with a library may show a half-way picture of a ball action; B3: the referee points to the spot
  'src/matchday/renderers/iso-stadium.js',    // A2: the corner fans, end walls and pylons in the ground's depth order, and their crowd rising; closeout: only a stand's people rise, in whole rows
  'src/matchday/renderers/isometric.js',      // A2: the name over the man on the ball; the Blender library (3 Dec): a review build can change the players' style while a match is on the screen; the B2 closeout: the wider phone camera for a long free kick
  'src/matchday/capture.js',                  // B2: the record's direct free kicks and each player's recorded shots are read into the presentation
  'src/matchday/schema.js',                   // B2: the FREE_KICK event and the free kick's fields; B3: the PENALTY event and the 'penalty' technique
  'src/matchday/behaviour.js',                // B2: the men of a free kick's wall may stand shoulder to shoulder; a goalkeeper down after a dive gets up where he is; B3: a window can place the referee
  'src/matchday/trajectories.js',             // B2: the same (they are not pushed apart)
  'src/matchday/interactions.js',             // B2: a free kick's flight (its height and bend), the keeper's dive from the record, the wall struck where it stands, the camera's interest while the ball is placed; B3: the camera's interest while a penalty waits
  'src/matchday/playback.js',                 // B2: free kicks in the highlights (goal, save, post or bar always; wide, over and the wall never picked) and a window a caller asks to see; B3: every penalty in the highlights
  'src/matchday/audio.js',                    // B2: the referee's whistles and the crowd's hush and rise for a free kick; B3: a penalty's roar, hush and rise
  'src/matchday/renderers/pixelart.js',       // Stage D, D-a (9 Dec): the two linesmen drawn as the referee is (their raised flag as his card)
  'src/matchday/renderers/iso-camera.js',     // B2: a free kick's men and goal may stand nearer the edge of the picture; the B2 closeout: the scale a long free kick needs on a phone, and the zoom to it
  'src/matchday/textmatch.js',               // Stage Q, Q-b5d (UI14, the text match; John, 17 December 2026, 18:51, MATCHDAY-STAGE-Q-B5D-DECISIONS.md): NEW. It reads the match's presentation (capture and timeline) and tells it as text; it changes nothing of the watched match, and the engine is not touched (held above). Also matchday-ui.js, already on the list: the text match's screen and buttons
];
const ART_CHANGED = [           // the painted art a stage has deliberately changed or added (everything else is held file by file)
  /^assets\/matchday\/isometric\/E\/piece-(corner[A-D]|end[BD]|pylon[AB])-(24|16|12)\.(png|json)$/,   // A2: the four corners rebuilt, two end walls, two pylons
  /^assets\/matchday\/isometric\/E\/piece-left-(24|16|12)\.(png|json)$/,                              // A2: the X=0 end's top rows and back wall restored (the same painting, cut by its own outline)
  /^assets\/matchday\/isometric\/E\/overrides(-keepers)?-(24|16|12)\.png$/,                           // A2: the parry and getting-up pictures facing E and W, whose heads were cut off; Stage R correction 2 (John, 3 Dec): the head guard, 118 pictures a size that showed a face on a head turned away, every silhouette unchanged
  /^assets\/matchday\/isometric\/E\/(stand|piece-(near|right))-(24|16|12)\.json$/,                     // A2 closeout: a crowd mask and rise masks in the metadata of the three stands whose pictures did not change, so only their people rise for a goal (the pictures themselves are still held)
  /^assets\/matchday\/isometric\/E\/stand-(24|16|12)\.png$/,                                             // A2 closeout: the main stand's crowd repainted facing the camera (John's choice p2 of 2 Dec), with a clear stairway at each section's end; the stand's geometry, roof, pillars and barriers are the Blender model's
  /^assets\/matchday\/isometric\/(A|B|E)\/patterns-(24|16|12)\.png$/,                                    // Stage R correction 1 (John, 3 Dec): the shirt-pattern layer written at a scale that holds all three bits, so stripes and hoops are whole (they were lost on the quarters' half of a shirt); the same geometry, pixel for pixel, in every value that was not lost
  /^assets\/matchday\/isometric\/(A|B|E)\/players-(24|16|12)\.json$/,                                    // Stage R correction 1: the manifests name that scale (patternScale) and nothing else in them changes
  /^assets\/matchday\/isometric\/D\/(inherit|blender-(24|16|12)\.(png|json))$/,                             // Stage R (John, 3 Dec): the Blender player library, model D2, a NEW style beside the painted one; nothing of style E is changed by it
  /^assets\/matchday\/isometric\/B\/piece-boards-(24|16|12)\.(png|json)$/,                                // A2 closeout: the advertising boards replaced (the licence check of 1 December): our own Blender boards with marks of our own drawing, styled through the style E route with no depth estimator (John's choice, painter pair 4, 2 Dec)
  /^assets\/matchday\/archive\/D\/blender-(24|16|12)\.(png|json)$/,                                      // Stage Q, Q-b1, the closeout (John, 13 December 2026: "please remove genuinely superseded and unused artwork from the normal build, whilst preserving the previous assets and checkpoints for historical comparisons"): the Blender pictures the longer strides replaced, moved out of style D's sheets into an archive of their own, pixel for pixel (tools/blender-library/retire_sheets.py). No build reads this folder; nothing of styles A, B or E is changed by it
  /^assets\/matchday\/archive\/D-flag\/blender-(24|16|12)\.(png|json)$/,                                 // Stage Q, the artwork review (John, 15 December 2026, 11:41: "Please replace the 35 rows, archive the originals"): the linesman's 35 flag rows as they were, kept pixel for pixel in an archive of their own when style D's sheets were given the rows made again with a visible pole and the whole cloth (tools/blender-library/flag_sheets.py). They keep their pose names, so they cannot join archive/D. No build reads this folder; nothing of styles A, B or E is changed by it
];

ok(REF.commit === '747543d' && /^[0-9a-f]{32}$/.test(REF.engine), 'the reference is the Milestone 3 checkpoint, 747543d');
// STAGE B1 (John, 4 December 2026, 18:42): the engine is changed, by the one change this file said was approved: it now writes the
// record of penalties, direct free kicks and the shoot-out (CFG.RECORDS.SETPIECE). So the engine is no longer the same file. The
// Milestone 3 engine is kept, byte for byte, as legacy/engine.milestone3.js and is held to the same fingerprint here, and
// test-setpieces.js plays whole games on both: everything but the new record must be identical, to the letter, and with the
// record switched off the saved game must be the Milestone 3 saved game. B1 changes no module of the match viewer and no art.
ok(md5('legacy/engine.milestone3.js') === REF.engine, 'the Milestone 3 engine is kept byte for byte (legacy/engine.milestone3.js), for the whole-game identity test of test-setpieces.js: no result, scorer, card, injury, statistic, saved game or random number may differ from it');
// STAGE S (John, 7 December 2026, 17:22: S-a, the substitution rules in the engine): the ENGINE is changed again, and the rules
// are off in the game at S-a. Held three ways: test-subs-off.js plays three games for three seasons and holds the saved game after
// every week to the engine before Stage S (commit be9d9eb); that engine is kept byte for byte as legacy/engine.pre-stage-s.js; and
// here, every change Stage S has made (tools/reference/stage-s-engine-edits.json) taken out again must leave that file to the
// letter, and that file must be the B1 engine checked below. A Stage S change not listed there fails this check.
const SE = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/stage-s-engine-edits.json'), 'utf8'));
ok(md5(SE.before) === SE.beforeMd5, 'the engine before Stage S is kept byte for byte (legacy/engine.pre-stage-s.js, from be9d9eb)');
// STAGE D (John, 9 December 2026, 14:43: D-a, the officials' record in the engine). The same three ways: test-subs-off.js and
// test-subs-on.js hold every week of the saved game to the references with the record switched off, and with it on and left out;
// the engine as Stage S closed it (20a40d6) is kept byte for byte as legacy/engine.pre-stage-d.js; and here every change Stage D
// has made (tools/reference/stage-d-engine-edits.json) taken out again must leave that file to the letter. (A justified change,
// MATCHDAY-STAGE-D-A.md: the Stage S check below now starts from what is left once Stage D's changes are taken out, which is that
// file, rather than from engine.js itself.)
// STAGE Q (Q-a continued, 11 December 2026: John asked for Q13, the named-bench correction, built and measured before he adopts
// it; it is in the engine behind CFG.SUBS.FILL_BENCH, off). The same method again: the engine as Stage D closed it (7099096) is kept
// byte for byte as legacy/engine.pre-stage-q.js, and every change Stage Q has made (tools/reference/stage-q-engine-edits.json)
// taken out again must leave that file to the letter. (A justified change, as at D-a: the Stage D check below now starts from what
// is left once Stage Q's changes are taken out, rather than from engine.js itself. MATCHDAY-STAGE-Q-A2.md; TESTING-BACKLOG.md, 16.)
// STAGE Q, Q-b5e (John, 18 December 2026, 11:22: the approved gameplay and balance changes, MATCHDAY-STAGE-Q-B5E-DECISIONS.md):
// the ENGINE is changed again, behind five switches (CFG.QB5E) and an option of newGame. The same method: the engine of the Q-b5d
// checkpoint (23c13df) is kept byte for byte as legacy/engine.qb5d.js; test-qb5e.js part 0 holds whole games with every switch
// off to it in every field; and here every change Q-b5e made (tools/reference/stage-q-b5e-engine-edits.json, written by
// tools/qb5e-engine-edits.py) taken out again must leave that file to the letter. (A justified change, as at D-a and Q-a: the
// Stage Q check below now starts from what is left once Q-b5e's changes are taken out, rather than from engine.js itself.)
// STAGE Q, Q-d1 (John, 22 December 2026, 17:04: Q38, Option 2, "a specifically authorised exception to the feature freeze";
// MATCHDAY-STAGE-Q-C4-APPROVAL.md, section 4): the ENGINE is changed again, behind one more switch (CFG.QB5E.NO_YOUTH_WAGE). The same
// method: the engine of the approved Q-c3 build (494b2d5) is kept byte for byte as legacy/engine.qc3.js, and every change Q-d1 made
// (tools/reference/stage-q-d1-engine-edits.json, written by tools/qd1-engine-edits.py) taken out again must leave that file to the
// letter. (A justified change, as at D-a, Q-a and Q-b5e: the Q-b5e check below now starts from what is left once Q-d1's changes are
// taken out, rather than from engine.js itself. No check is removed and none is loosened.)
const SQD1 = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/stage-q-d1-engine-edits.json'), 'utf8'));
ok(md5(SQD1.before) === SQD1.beforeMd5, 'the engine of the approved Q-c3 build is kept byte for byte (legacy/engine.qc3.js, from 494b2d5)');
let ENGINE_BEFORE_QD1 = null;
{ let t = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8'); const pre = fs.readFileSync(path.join(__dirname, SQD1.before), 'utf8'); let found = true;
  for (const [now, before] of SQD1.pairs){ if (t.indexOf(now) < 0){ found = false; break; } t = t.replace(now, before); }
  ok(found && t === pre, 'engine.js is the engine of the approved Q-c3 build with Q-d1\'s listed changes and nothing else: its ' + SQD1.pairs.length + ' listed changes taken out again leave that file to the letter');
  ENGINE_BEFORE_QD1 = t; }
const SQE = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/stage-q-b5e-engine-edits.json'), 'utf8'));
ok(md5(SQE.before) === SQE.beforeMd5, 'the engine of the Q-b5d checkpoint is kept byte for byte (legacy/engine.qb5d.js, from 23c13df)');
let ENGINE_BEFORE_QB5E = null;
{ let t = ENGINE_BEFORE_QD1; const pre = fs.readFileSync(path.join(__dirname, SQE.before), 'utf8'); let found = true;
  for (const [now, before] of SQE.pairs){ if (t.indexOf(now) < 0){ found = false; break; } t = t.replace(now, before); }
  ok(found && t === pre, 'the engine of the approved Q-c3 build is the engine of the Q-b5d checkpoint with Q-b5e\'s listed changes and nothing else: its ' + SQE.pairs.length + ' listed changes taken out again leave that file to the letter');
  ENGINE_BEFORE_QB5E = t; }
const SQ = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/stage-q-engine-edits.json'), 'utf8'));
ok(md5(SQ.before) === SQ.beforeMd5, 'the engine as Stage D closed it is kept byte for byte (legacy/engine.pre-stage-q.js, from 7099096)');
let ENGINE_BEFORE_Q = null;
{ let t = ENGINE_BEFORE_QB5E; const pre = fs.readFileSync(path.join(__dirname, SQ.before), 'utf8'); let found = true;
  for (const [from, to] of SQ.blocks){ const i = t.indexOf(from), j = t.indexOf(to, i); if (i < 0 || j < 0){ found = false; break; } t = t.slice(0, i) + t.slice(j); }
  for (const [now, before] of SQ.pairs){ const k = before===''? now + '\n' : now; if (t.indexOf(k) < 0){ found = false; break; } t = t.replace(k, before); }
  ok(found && t === pre, 'the engine of the Q-b5d checkpoint is the engine as Stage D closed it with Stage Q\'s listed changes and nothing else: its function and its ' + SQ.pairs.length + ' listed changes taken out again leave that file to the letter');
  ENGINE_BEFORE_Q = t; }
const SD = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/stage-d-engine-edits.json'), 'utf8'));
ok(md5(SD.before) === SD.beforeMd5, 'the engine as Stage S closed it is kept byte for byte (legacy/engine.pre-stage-d.js, from 20a40d6)');
let ENGINE_BEFORE_D = null;
{ let t = ENGINE_BEFORE_Q; const pre = fs.readFileSync(path.join(__dirname, SD.before), 'utf8'); let found = true;
  for (const [from, to] of SD.blocks){ const i = t.indexOf(from), j = t.indexOf(to, i); if (i < 0 || j < 0){ found = false; break; } t = t.slice(0, i) + t.slice(j); }
  for (const [now, before] of SD.pairs){ const k = before===''? now + '\n' : now; if (t.indexOf(k) < 0){ found = false; break; } t = t.replace(k, before); }
  ok(found && t === pre, 'the engine as Stage D closed it is the engine as Stage S closed it with Stage D\'s listed changes and nothing else: its settings, its functions and its ' + SD.pairs.length + ' listed lines taken out again leave that file to the letter');
  ENGINE_BEFORE_D = t; }
{ let t = ENGINE_BEFORE_D; const pre = fs.readFileSync(path.join(__dirname, SE.before), 'utf8'); let found = true;
  for (const [from, to] of SE.blocks){ const i = t.indexOf(from), j = t.indexOf(to, i); if (i < 0 || j < 0){ found = false; break; } t = t.slice(0, i) + t.slice(j); }
  for (const [now, before] of SE.pairs){ const k = before===''? now + '\n' : now; if (t.indexOf(k) < 0){ found = false; break; } t = t.replace(k, before); }
  ok(found && t === pre, 'the engine as Stage S closed it is the engine before Stage S with Stage S\'s listed changes and nothing else: its settings, its functions and its ' + SE.pairs.length + ' listed lines taken out again leave that file to the letter'); }
{ const src = fs.readFileSync(path.join(__dirname, SE.before), 'utf8'), old = fs.readFileSync(path.join(__dirname, 'legacy/engine.milestone3.js'), 'utf8');
  // what B1 added, taken out again, leaves the Milestone 3 engine: so nothing else in the file was touched
  const cut = (t, from, to) => { const i = t.indexOf(from), j = t.indexOf(to, i); return i < 0 || j < 0? null : t.slice(0, i) + t.slice(j); };
  let back = src; back = cut(back, '    FORM: 5,\n    // ---- Penalties, direct free kicks and the shoot-out', '  SEAT_COST: 120,'); if (back) back = back.replace('  SEAT_COST: 120,', '    FORM: 5 },\n  SEAT_COST: 120,');
  if (back) back = cut(back, '  // penalties, direct free kicks and the shoot-out: noted last', '  // each first-team player\'s season (clubs of the four divisions only)');
  if (back) back = cut(back, '// ---------- Penalties, direct free kicks and the shoot-out (milestone 4, stage B1). See CFG.RECORDS.SETPIECE. ----------', 'const LINES = [\'GK\', \'DEF\', \'MID\', \'FWD\'];');
  if (back) back = back.replace('  setPieceRows, shootOutRows,\n', '');
  ok(back === old, 'the engine before Stage S is the Milestone 3 engine with stage B1\'s record added and nothing else changed: its settings, its two functions, the one line that calls them and their two names taken out again leave the Milestone 3 file to the letter'); }
{ const now = walk('src/matchday').sort(), then = Object.keys(REF.matchday).sort(); const moved = now.filter(f => !VIEWER_CHANGED.includes(f) && REF.matchday[f] !== md5(f)), gone = then.filter(f => !now.includes(f)), added = now.filter(f => !then.includes(f) && !VIEWER_CHANGED.includes(f));
  ok(moved.length === 0 && gone.length === 0 && added.length === 0, `the match viewer: all ${then.length} modules are the Milestone 3 ones, apart from the ${VIEWER_CHANGED.length} a stage has said it changed` + (moved.length || gone.length || added.length? ` | changed: ${moved.join(', ')} gone: ${gone.join(', ')} new: ${added.join(', ')}` : '')); }
{ const art = walk('assets/matchday').sort(); const allowed = f => ART_CHANGED.some(r => r.test(f)); const each = REF.art.each;
  const moved = art.filter(f => !allowed(f) && each[f] !== md5(f)), gone = Object.keys(each).filter(f => !art.includes(f)), touched = art.filter(f => allowed(f) && each[f] !== md5(f));
  ok(Object.keys(each).length === REF.art.files, 'the reference holds every art file of the Milestone 3 checkpoint ('+REF.art.files+')');
  ok(moved.length === 0 && gone.length === 0, `the painted art: every file a stage has not said it would change is the Milestone 3 one (${art.length - touched.length} held, ${touched.length} changed or added by a stage that said so)` + (moved.length || gone.length? ` | changed: ${moved.slice(0, 8).join(', ')} gone: ${gone.slice(0, 8).join(', ')}` : '')); }
// the rules switches still hold the older rules: they are part of the engine, so this follows from the first check, and is said plainly
{ const E = require('./engine.js'); ok(typeof E.playMatch === 'function' && E.SAVE_VERSION === 4, 'and the save format is still 4'); }
// No picture or recording is in the repository outside the places that hold the game's art and its references (Milestone 4,
// after a folder of audit screenshots was committed by mistake at Stage A2 and had to be taken out of the branch's history).
// The audit and picture tools write to folders that .gitignore names; this check is the second line. It looks at what git
// tracks and at what is staged; outside a git checkout (a zip of the source) there is nothing to look at and it passes.
{ let tracked = null; try { const run = a => require('child_process').execFileSync('git', a, { cwd: __dirname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).split('\n').filter(Boolean); tracked = [...new Set(run(['ls-files']).concat(run(['diff', '--cached', '--name-only', '--diff-filter=AM'])))]; } catch (e){ tracked = null; }
  const PICTURE = /\.(png|jpe?g|gif|webp|bmp|mp4|webm|mov)$/i, HOME = [/^assets\//, /^legacy\//, /^tools\/visual-rnd\/refs-pieces\//, /^icon-(192|512)\.png$/];
  const stray = tracked? tracked.filter(f => PICTURE.test(f) && !HOME.some(r => r.test(f))) : [];
  ok(stray.length === 0, tracked? `no picture or recording is tracked or staged outside the art and reference folders (${tracked.filter(f => PICTURE.test(f)).length} pictures, all in their places)` + (stray.length? ' | stray: ' + stray.slice(0, 8).join(', ') : '') : 'not a git checkout: nothing to check'); }

console.log(`${checks} checks, ${fails} failures`);
console.log(fails? 'PRESENTATION-ONLY SAFEGUARD FAILED' : 'PRESENTATION-ONLY SAFEGUARD OK');
process.exit(fails? 1 : 0);
