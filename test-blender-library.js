'use strict';
// Milestone 4, Stage R: the Blender player library (style D, model D2).
//
// John approved D2 as the definitive player model on 3 December 2026 and asked that its proportions, materials, lighting,
// hairstyles and clothing be locked, that the painted library stay beside it untouched, and that nothing reach the
// released game without his approval. This suite holds those three things:
//
//   the lock      the scripts that decide what a player looks like are the ones the lock was taken on
//                 (tools/blender-library/model-d2.lock.json), and the sheets in the game were made under that lock;
//   the library   every pose it says it has is there in every frame, for the three hairstyles, for an outfield player and
//                 for a goalkeeper, at the three sizes, with the same index at each; the skeletons the game holds for its
//                 walk, run and sprint start are the ones the pictures were rendered from;
//   its place     the Blender style is a folder of its own that adds files and replaces none of the painted style's, and
//                 the game as built for release does not carry it.
// The pictures themselves are judged by tools/blender-library/audit.py, whose findings are the Blender style's own
// baseline (tools/reference/blender-library-audit.json); the painted style keeps its own audits and backlog.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } else console.log('  ok  ', m); };
const R = f => path.join(__dirname, f); const J = f => JSON.parse(fs.readFileSync(R(f), 'utf8')); const sha = f => crypto.createHash('sha256').update(fs.readFileSync(R(f))).digest('hex');
const LIB = 'tools/blender-library', D = 'assets/matchday/isometric/D';

// ---- the lock ----
const lock = J(LIB + '/model-d2.lock.json');
{ const moved = Object.keys(lock.files).filter(f => !fs.existsSync(R(f)) || sha(f) !== lock.files[f]);
  ok(lock.model === 'd2' && Object.keys(lock.files).length === 4 && moved.length === 0, `the four scripts that decide a player's look are the ones locked as ${lock.id} (the figure and its light, the conversion, the tone steps, the render command)` + (moved.length? ' | changed: ' + moved.join(', ') : ''));
  ok(Object.keys(lock.reference).length === 5 && Object.values(lock.reference).every(h => /^[0-9a-f]{64}$/.test(h)), 'the lock holds the finished pixels of five reference rows (standing in three hairstyles, a goalkeeper, the run\'s first frame)');
  const sh = fs.readFileSync(R(LIB + '/render.sh'), 'utf8'); ok(/--model d2 --fit --sun 4\.4 --sky 0\.3 --samples 6/.test(sh), 'the render command names the approved settings: model d2, sun 4.4, sky 0.3, 6 samples, cells fitted'); }

// ---- the library ----
const metas = {}; for (const spr of [24, 16, 12]) metas[spr] = J(`${D}/blender-${spr}.json`);
// Stage Q, Q-b1, the closeout (13 December 2026; justified changes, TESTING-BACKLOG.md, section 20). John: "please remove
// genuinely superseded and unused artwork from the normal build, whilst preserving the previous assets and checkpoints for
// historical comparisons". The pictures the full set of longer strides replaced (RETIRED: the run, the sprint start, the
// sprint, walking with the ball in the hands, a long throw's run-up, the linesman's run) are no longer in the game's sheets;
// they are in the archive (assets/matchday/archive/D, tools/blender-library/retire_sheets.py), pixel for pixel. Each check below that named
// one of them is kept word for word and made on the two together (the comparison library, compare-index.js); beside it the
// game's own sheets are checked for what they now hold, and the archive for what it keeps.
const ARCH = 'assets/matchday/archive/D'; const RETIRED = { stride: 12, accel: 6, sprint: 10, carrywalk: 8, throwrun: 6, flagrun: 12 };
const compareIndex = require(R(LIB + '/compare-index.js')); const cmetas = {}, ametas = {}; for (const spr of [24, 16, 12]){ cmetas[spr] = compareIndex(__dirname, spr); ametas[spr] = J(`${ARCH}/blender-${spr}.json`); }
{ const m = metas[24]; const HAIRS = [0, 1, 2]; let missing = [], cells = 0;
  // Stage D, D-a (a justified change, MATCHDAY-STAGE-D-A.md): the match officials' poses (the referee's raised arm, the linesmen
  // with their flags) are drawn for the referee's figure only, the outfield figure in hairstyle 0, so the index names them as
  // officials' poses and they are whole for that figure; every player's pose is still whole for three hairstyles and both figures
  const OFFICIAL = new Set(m.officials || []);
  { const mc = cmetas[24], OFFICIAL = new Set(mc.officials || []);   // (the closeout: on the comparison library, which holds the linesman's old run)
    ok([24, 16, 12].every(spr => JSON.stringify(cmetas[spr].officials || []) === JSON.stringify(mc.officials || [])) && ['armup', 'flagidle', 'flagpoint', 'flagrun', 'flagside', 'flagup'].every(p => OFFICIAL.has(p)) && [...OFFICIAL].every(p => !/^(idle|walk|stride|accel)$/.test(p)),
      `the officials' poses are named as such at the three sizes: ${[...OFFICIAL].join(', ')} (Stage D, D-a: for the referee's figure only)`); }
  ok([24, 16, 12].every(spr => JSON.stringify(metas[spr].officials || []) === JSON.stringify(m.officials || [])) && ['armup', 'flagidle', 'flagpoint', 'flagjog', 'flagqrun', 'flagside', 'flagup'].every(p => OFFICIAL.has(p)) && !OFFICIAL.has('flagrun') && [...OFFICIAL].every(p => !/^(idle|walk|qtrot|qaccel)$/.test(p)),
    `in the game's own sheets the linesman runs on the longer strides (flagjog, and flagqrun from 4.5 m/s): ${[...OFFICIAL].join(', ')}`);
  for (const spr of [24, 16, 12]){ const keys = new Set(metas[spr].rows.map(r => r[0]));
    for (const [pose, n] of Object.entries(metas[spr].poses)) for (let f = 0; f < n; f++) for (const h of OFFICIAL.has(pose)? [0] : HAIRS) for (const pre of OFFICIAL.has(pose)? [''] : ['', 'gk|']){ const k = `${pre}${pose}|${f}|${h}`; cells += 8; if (!keys.has(k)) missing.push(spr + ':' + k); }
    ok(metas[spr].lock === lock.id && metas[spr].model === 'd2', `the size ${spr} sheet was made under the lock ${lock.id}`);
    ok(JSON.stringify(metas[spr].poses) === JSON.stringify(m.poses) && JSON.stringify(metas[spr].moves) === JSON.stringify(m.moves) && metas[spr].rows.length === m.rows.length && metas[spr].dirs.join() === 'E,SE,S,SW,W,NW,N,NE', `the size ${spr} index names the same poses, movement and eight headings as the others`);
    const png = fs.readFileSync(R(`${D}/blender-${spr}.png`)); const w = png.readUInt32BE(16), h = png.readUInt32BE(20); const fit = metas[spr].rows.every(([k, y, cw, ch, feet, x]) => y >= 0 && y + ch <= h && x >= 0 && x + cw*8 <= w && feet > 0 && feet <= ch); const stacked = metas[spr].rows.every((r, i, a) => a.every((q, j) => j <= i || q[1] >= r[1] + r[3] || r[1] >= q[1] + q[3] || q[5] >= r[5] + r[2]*8 || r[5] >= q[5] + q[2]*8));
    ok(fit && stacked, `the size ${spr} sheet (${w} x ${h}) holds every row its index names, none over another`); }
  ok(missing.length === 0, `every pose is whole: ${Object.entries(m.poses).map(([p, n]) => p + ' ' + n).join(', ')} frames, each for three hairstyles, outfield and goalkeeper, eight headings, three sizes (${cells} pictures)` + (missing.length? ' | missing: ' + missing.slice(0, 6).join(', ') : ''));
  { const m = cmetas[24];   // (the closeout: on the comparison library)
    ok(m.moves.walk === 'walk' && m.moves.run === 'stride' && m.moves.start === 'accel' && m.poses.walk === 8 && m.poses.stride === 12 && m.poses.accel === 6 && m.poses.idle === 1, 'checkpoint 1 is all there: standing, the eight-frame walk, the twelve-frame run and the six-frame sprint start'); }
  ok(m.moves.walk === 'walk' && m.moves.run === 'qtrot' && m.moves.start === 'qaccel' && m.poses.walk === 8 && m.poses.qtrot === 12 && m.poses.qaccel === 8 && m.poses.idle === 1 && Object.keys(RETIRED).every(p => !m.poses[p]),
    'the game\'s own sheets run on the longer strides: standing, the eight-frame walk, the twelve-frame longer trot and the eight-frame longer sprint start; none of the pictures they replaced (' + Object.keys(RETIRED).join(', ') + ') is in them');
  // the archive: exactly the retired poses, each whole (three hairstyles, outfield and goalkeeper; the linesman's run for the
  // referee's figure), the same at the three sizes, made under the lock, its files the ones recorded
  { const a = ametas[24]; const AO = new Set(a.officials || []); let lost = [], n = 0;
    for (const spr of [24, 16, 12]){ const keys = new Set(ametas[spr].rows.map(r => r[0])); for (const [pose, c] of Object.entries(ametas[spr].poses)) for (let f = 0; f < c; f++) for (const h of AO.has(pose)? [0] : [0, 1, 2]) for (const pre of AO.has(pose)? [''] : ['', 'gk|']){ n += 8; if (!keys.has(`${pre}${pose}|${f}|${h}`)) lost.push(spr + ':' + pose); } }
    const ref = J('tools/reference/blender-library-sheets.json');
    ok(JSON.stringify(Object.keys(a.poses).sort()) === JSON.stringify(Object.keys(RETIRED).sort()) && Object.entries(RETIRED).every(([p, c]) => a.poses[p] === c) && lost.length === 0 && [24, 16, 12].every(spr => ametas[spr].lock === lock.id && JSON.stringify(ametas[spr].poses) === JSON.stringify(a.poses) && ref.archive && sha(`${ARCH}/blender-${spr}.png`) === ref.archive[spr].sha256) && a.moves.run === 'stride' && a.moves.start === 'accel' && AO.has('flagrun'),
      `the archive keeps every picture the longer strides replaced (${Object.entries(a.poses).map(([p, c]) => p + ' ' + c).join(', ')}: ${n/3} pictures a size), each whole, made under the lock ${lock.id}, the three files the ones recorded` + (lost.length? ' | lost: ' + lost.slice(0, 6).join(', ') : '')); }
  // An addition, justified here (Stage Q, the artwork review; John, 15 December 2026, 11:41: "Please replace the 35 rows, archive
  // the originals"). The linesman's 35 flag rows were made again with a pole 6.3 cm across running from his hand to its tip and
  // the cloth whole (tools/blender-library/flag_sheets.py). They keep their names, so the rows as they were cannot join the
  // archive above (which holds poses the game no longer has): they are kept, pixel for pixel, in an archive of their own. This
  // holds that archive as the check above holds the other: exactly the seven flag poses, 35 rows, whole at the three sizes, made
  // under the lock, its files the ones recorded; and that the game's sheets still hold all 35 under the same names.
  { const FARCH = 'assets/matchday/archive/D-flag'; const FLAGS = { flagidle: 1, flagup: 1, flagpoint: 3, flagside: 4, flagwave: 2, flagjog: 12, flagqrun: 12 }; const ref = J('tools/reference/blender-library-sheets.json');
    const fm = {}; for (const spr of [24, 16, 12]) fm[spr] = J(`${FARCH}/blender-${spr}.json`); let lost = [], n = 0;
    for (const spr of [24, 16, 12]){ const keys = new Set(fm[spr].rows.map(r => r[0])), own = new Set(metas[spr].rows.map(r => r[0])); for (const [pose, c] of Object.entries(FLAGS)) for (let f = 0; f < c; f++){ n += 8; if (!keys.has(`${pose}|${f}|0`) || !own.has(`${pose}|${f}|0`)) lost.push(spr + ':' + pose + '|' + f); } }
    ok(lost.length === 0 && [24, 16, 12].every(spr => fm[spr].rows.length === 35 && JSON.stringify(fm[spr].poses) === JSON.stringify(fm[24].poses) && Object.entries(FLAGS).every(([p, c]) => fm[spr].poses[p] === c) && Object.keys(fm[spr].poses).length === 7 && fm[spr].lock === lock.id && ref.flagArchive && sha(`${FARCH}/blender-${spr}.png`) === ref.flagArchive[spr].sha256 && ref.sizes[spr].flagReplaced === 280),
      `the linesman's flag pictures as they were before 15 December 2026 are kept in an archive of their own (${Object.entries(FLAGS).map(([p, c]) => p + ' ' + c).join(', ')}: ${n/3} pictures a size), made under the lock ${lock.id}, the three files the ones recorded; the game's sheets hold the same 35 rows made again` + (lost.length? ' | lost: ' + lost.slice(0, 6).join(', ') : '')); }
  const ACTIONS = { kick: 4, shoot: 4, receive: 2, poke: 1, slide: 2, block: 1, getup: 2, header: 3, volley: 3 }, BETWEEN = { kick: 3, shoot: 3, volley: 2, header: 2, receive: 1, slide: 1, getup: 1 };
  ok(Object.entries(ACTIONS).every(([p, n]) => m.poses[p] === n) && Object.entries(BETWEEN).every(([p, n]) => m.poses[p + '_b'] === n), 'checkpoint 2 is all there: every ball action in the game\'s own number of key pictures (pass 4, shot 4, touch 2, poke 1, slide 2, block 1, getting up 2, header 3, volley 3) and one picture half way between each two');
  // complete: every picture the game can ask of a player, a goalkeeper or the referee is in the library, so the Blender style
  // takes nothing from the painted library (John, 4 December 2026: "without any remaining dependency on painted player
  // animations when the Blender style is selected. Please verify this explicitly")
  { globalThis.window = undefined; globalThis.Matchday = globalThis.Matchday || {}; for (const f of ['schema', 'sprites', 'renderers/iso-projection', 'iso-sprites']) require(R('src/matchday/' + f + '.js'));
    const SPp = globalThis.Matchday.isoSprites.POSES; const keys = new Set(m.rows.map(r => r[0])); const lacking = [];
    const asked = Object.entries(SPp).filter(([p]) => p !== 'walk' && p !== 'run').concat([['walk', m.poses.walk], [m.moves.run, m.poses[m.moves.run]], [m.moves.start, m.poses[m.moves.start]]]);
    for (const [p, n] of asked) for (let f = 0; f < n; f++) for (const h of [0, 1, 2]) for (const pre of ['', 'gk|']) if (!keys.has(`${pre}${p}|${f}|${h}`)) lacking.push(`${pre}${p}|${f}|${h}`);
    ok(lacking.length === 0 && asked.length >= 28 && m.moves.walk === 'walk' && !SPp.stride, `the library is complete: all ${asked.length} poses the game shows (every pose of the painted library, with the game's four-frame walk and six-frame run replaced by the library's own walk, run and sprint start) are there in every frame, hairstyle and heading, for an outfield player and a goalkeeper; the referee is drawn from the outfield rows` + (lacking.length? ' | lacking: ' + lacking.slice(0, 8).join(', ') : '')); }
  // the finished sheets are the reference for the Blender library: a sheet that differs from it has changed
  { const ref = J('tools/reference/blender-library-sheets.json'); const same = [24, 16, 12].every(spr => sha(`${D}/blender-${spr}.png`) === ref.sizes[spr].sha256 && metas[spr].rows.length === ref.sizes[spr].rows);
    ok(same && ref.lock === lock.id, `the three sheets are the ones recorded as the Blender library's own reference (tools/reference/blender-library-sheets.json: ${ref.sizes[24].pictures} pictures a size, made under lock ${ref.lock})`); }
  ok(m.keeperHair === true, 'a goalkeeper has a row for each hairstyle (the painted library has one hairstyle for goalkeepers)'); }
// the skeletons the game holds are the ones the pictures were rendered from
{ globalThis.window = undefined; globalThis.Matchday = globalThis.Matchday || {}; for (const f of ['schema', 'sprites', 'renderers/iso-projection', 'iso-sprites', 'iso-moves']) require(R('src/matchday/' + f + '.js'));
  const MV = globalThis.Matchday.isoMoves; const joints = J('tools/visual-rnd/stage-r/joints-r.json'); let worst = 0, n = 0;
  for (const [name, count] of Object.entries(MV.SOURCE)) for (let f = 0; f < count; f++){ const a = MV.source(name, f), b = joints.poses[name + ':' + f].joints; for (const k of Object.keys(b)){ if (!Array.isArray(b[k])){ if (b[k] !== a[k]) worst = 1; continue; } for (let i = 0; i < b[k].length; i++){ worst = Math.max(worst, Math.abs(a[k][i] - b[k][i])); n++; } } }
  ok(worst < 1e-9 && n > 1000, `the game's skeletons for the walk, the run and the sprint start are the ones the pictures were rendered from (${n} coordinates, largest difference ${worst.toExponential(1)} m)`);
  const frames = J(LIB + '/frames-library.json'); const lost = frames.groups.flatMap(g => g.frames).filter(k => !joints.poses[k]); ok(lost.length === 0 && frames.groups.length >= 342, `every grid the library renders (${frames.groups.length}) has its pose in the joints file`);
  // the same foot leads in the walk and in the run at every point of the game's cycle, so a change of pace does not change feet
  const lead = j => { const d = j.footL[0] - j.footR[0]; return Math.abs(d) <= 0.1? 0 : Math.sign(d); }; let clash = 0;
  for (let i = 0; i < 240; i++){ const u = i/240; const a = lead(MV.source('walk8', Math.floor(u*8))), b = lead(MV.source('stride', Math.floor(u*12))), c = lead(MV.source('accel', Math.floor(u*6))); if ((a && b && a !== b) || (b && c && b !== c)) clash++; }
  ok(clash === 0, 'the walk, the run and the sprint start keep the same foot forward at every point of the cycle (no change of feet on a change of pace)');
  // Stage Q, Q-b1, second iteration (12 December 2026; a check added with the pictures it checks, none altered): the longer
  // strides the game chooses between by speed keep the same foot forward too, each taken at its own turn (iso-moves.js QSETS),
  // against each other, the library's walk and run, and the sprint start; and every limb in them keeps its own length
  // (the closeout, a justified change: the trot is now the longer trot where the library holds it, and the library's run where it
  // does not (QSETS' `or`). The check as it was written is made on the cycles it was written for: the trot as the library's run.)
  { const sets = MV.QSETS.map(q => q.or === 'run'? { name: 'stride', turn: 0 } : ({ name: q.pose || (q.move === 'walk'? 'walk8' : 'stride'), turn: q.turn || 0 })).concat([{ name: 'accel', turn: 0 }]); let clashQ = 0, pairs = 0;
    const pic = (s, u) => { const n = MV.SOURCE[s.name]; return MV.source(s.name, ((Math.floor(u*n) + s.turn) % n + n) % n); };
    for (let x = 0; x < sets.length; x++) for (let y = x + 1; y < sets.length; y++){ pairs++; for (let i = 0; i < 240; i++){ const a = lead(pic(sets[x], i/240)), b = lead(pic(sets[y], i/240)); if (a && b && a !== b) clashQ++; } }
    ok(MV.QSETS.length === 6 && pairs === 21 && clashQ === 0, `the longer strides (the walk, the trot, the jog, the run and the sprint the game chooses between by speed) keep the same foot forward at every point of the cycle, with each other and with the sprint start (${pairs} pairs, ${clashQ} clashes)`);
    let stretch = 0, limbs = 0; const len = (j, a, b) => Math.hypot(j[a][0] - j[b][0], j[a][1] - j[b][1], j[a][2] - j[b][2]);
    for (const [name, count] of Object.entries(MV.Q)) for (let f = 0; f < count; f++){ const j = MV.source(name, f); for (const sd of ['L', 'R']){ stretch = Math.max(stretch, Math.abs(len(j, 'hip' + sd, 'knee' + sd) - 0.45), Math.abs(len(j, 'knee' + sd, 'foot' + sd) - 0.45), Math.abs(len(j, 'sh' + sd, 'el' + sd) - 0.272), Math.abs(len(j, 'el' + sd, 'hand' + sd) - 0.224)); limbs += 4; } }
    ok(stretch < 0.012 && limbs >= 400, `in the longer strides and the stop every thigh, shin, upper arm and forearm keeps its own length (${limbs} limbs, the largest difference ${(stretch*1000).toFixed(1)} mm): a long stride lowers the hips, it does not stretch a leg`);
    // the closeout (checks added with the pictures they check): the full set. The longer trot, the longer sprint start and the
    // pictures with legs of their own (the ball in the hands walking and at a jog, a long throw's run-up, the linesman's run)
    // keep the same foot forward as every other cycle at every point of the game's cycle, each taken at its own turn
    const full = MV.QSETS.map(q => ({ name: q.pose || 'walk8', turn: q.turn || 0 })).concat(Object.values(MV.QOWN).flat().map(q => ({ name: q.pose, turn: q.turn || 0 }))); let clashF = 0, pairsF = 0;
    for (let x = 0; x < full.length; x++) for (let y = x + 1; y < full.length; y++){ pairsF++; for (let i = 0; i < 240; i++){ const a = lead(pic(full[x], i/240)), b = lead(pic(full[y], i/240)); if (a && b && a !== b) clashF++; } }
    ok(full.length === 12 && pairsF === 66 && clashF === 0 && full.every(q => MV.SOURCE[q.name]), `the full set (${full.map(q => q.name).join(', ')}) keeps the same foot forward at every point of the cycle (${pairsF} pairs, ${clashF} clashes)`);
    // every leg in them keeps its own length; so do the arms of the trot and the sprint start (the arms that hold the ball or the
    // flag are placed where the game draws the ball and where the flag was, as in the pictures they replace)
    let stretchX = 0, limbsX = 0;
    for (const [name, count] of Object.entries(MV.QX)) for (let f = 0; f < count; f++){ const j = MV.source(name, f); for (const sd of ['L', 'R']){ stretchX = Math.max(stretchX, Math.abs(len(j, 'hip' + sd, 'knee' + sd) - 0.45), Math.abs(len(j, 'knee' + sd, 'foot' + sd) - 0.45)); limbsX += 2;
      if (name === 'qtrot' || name === 'qaccel'){ stretchX = Math.max(stretchX, Math.abs(len(j, 'sh' + sd, 'el' + sd) - 0.272), Math.abs(len(j, 'el' + sd, 'hand' + sd) - 0.224)); limbsX += 2; } } }
    ok(stretchX < 0.012 && limbsX >= 300 && Object.keys(MV.QX).length === 7, `in the full set every thigh and shin keeps its own length, and every upper arm and forearm of the trot and the sprint start (${limbsX} limbs, the largest difference ${(stretchX*1000).toFixed(1)} mm)`);
    // a long throw's run-up: his wrists are under the ball where the game draws it above his head (0.2 m behind him, 2.15 m up),
    // as near it as they are in the throw's own first picture; the picture it replaced held its hands 0.44 m from it
    const BALL = [-0.20, 0, 2.15], gap = (name, f) => Math.max(...['L', 'R'].map(sd => { const h = MV.source(name, f)['hand' + sd]; return Math.hypot(h[0] - BALL[0], h[1] - BALL[1], h[2] - BALL[2]); }));
    let worst = 0; for (let f = 0; f < MV.SOURCE.qthrowrun; f++) worst = Math.max(worst, gap('qthrowrun', f));
    ok(worst <= gap('throw', 0) + 0.03 && gap('throwrun', 0) > 0.4, `the run-up's wrists are within ${worst.toFixed(2)} m of the middle of the ball above his head at every step (the throw's first picture: ${gap('throw', 0).toFixed(2)} m; the picture it replaced: ${gap('throwrun', 0).toFixed(2)} m)`); }
  // a ball action's key pictures are the game's own skeletons, untouched, so the ball is struck where it always was: the
  // joints file holds the game's pose for each, and the half-way picture has both feet no lower than in either key picture
  { const SP = globalThis.Matchday.isoSprites; let off = 0, n2 = 0, sunk = 0;
    for (const [p, c] of Object.entries(SP.POSES)) for (let f = 0; f < c; f++){ const a = SP.pose(p, f), b = joints.poses[p + ':' + f].joints; for (const k of Object.keys(b)) if (Array.isArray(b[k])) for (let i = 0; i < 3; i++){ off = Math.max(off, Math.abs(a[k][i] - b[k][i])); n2++; } }
    for (const [p, c] of Object.entries(MV.BETWEEN)) for (let f = 0; f < c; f++){ const j = MV.source(p + '_b', f), a = SP.pose(p, f), b = SP.pose(p, f + 1); for (const ft of ['footL', 'footR']) if (j[ft][2] < Math.min(a[ft][2], b[ft][2]) - 1e-9) sunk++; }
    ok(off < 1e-9 && n2 > 2500 && sunk === 0, `every key picture of every action is rendered from the game's own skeleton (${n2} coordinates, largest difference ${off.toExponential(1)} m), and no half-way picture puts a foot lower than its two key pictures do`); }
  // In play: the key pictures of every ball action appear at exactly the phases they do in the painted library (so the
  // picture showing as the ball is struck is the same one), and a half-way picture appears only in the last instant
  // before the next key picture
  { for (const f of ['iso-assets', 'renderers/iso-pitch', 'renderers/iso-stadium', 'renderers/iso-actors']) require(R('src/matchday/' + f + '.js'));
    const MD = globalThis.Matchday, ACT = MD.iso.actors; const lib0 = MD.isoAssets.library; let wrong = 0, shown = 0, early = 0, n3 = 0; const seen = {}, b2seen = {};
    for (const [action, detail] of [['pass', {}], ['shoot', {}], ['volley', {}], ['header', { z: 0.3 }], ['receive', {}], ['tackle', {}], ['tackle', { slide: false }], ['block', {}], ['block', { slide: true }], ['getup', {}], ['dive', {}], ['dive', { parry: true, z: 0.5 }], ['dive', { parry: true, z: 0.317 }], ['dive', { parry: true, z: 0 }], ['catch', {}], ['catch', { z: 0.5 }], ['celebrate', { variant: 1 }], ['celebrate', { variant: 2 }]]){
      for (let i = 0; i <= 1000; i++){ const ph = i/1000; const pl = () => ({ movement: 'idle', speedMs: 0, action, actionPhase: ph, actionDetail: detail, x: 0.5, y: 0.5 });
        MD.isoAssets.library = () => null; const p = ACT.poseFor(pl(), { dir: 'S', cyc: 0 }, 10); const pLater = ACT.poseFor(Object.assign(pl(), { actionPhase: Math.min(1, ph + MV.RULE.LEAD) }), { dir: 'S', cyc: 0 }, 10);
        MD.isoAssets.library = () => metas[24]; const q = ACT.poseFor(pl(), { dir: 'S', cyc: 0 }, 10); n3++;
        // Stage B2 (John, 5 December 2026): the goalkeeper's parry has two pictures the painted library has not. A ball below
        // PARRY_LOW is met by the way down (lowdive) and then the low parry; one between PARRY_LOW and PARRY_HIGH by the parry at
        // the waist (parrymid). Everything else is the painted library's key picture, as before.
        const zm = (detail.z || 0)*MD.iso.projection.BALL_Z_M, B2 = action === 'dive' && detail.parry && ph >= 0.18;
        if (B2 && zm < MV.RULE.PARRY_LOW && ph < 0.30){ b2seen.lowdive = 1; if (q.pose !== 'lowdive') wrong++; continue; }
        if (B2 && zm >= MV.RULE.PARRY_LOW && zm < MV.RULE.PARRY_HIGH && ph < 0.62){ b2seen.parrymid = 1; if (q.pose !== 'parrymid') wrong++; continue; }
        const between = /_b$/.test(q.pose); if (q.pose.replace(/_b$/, '') !== p.pose || q.frame !== p.frame || q.lift !== p.lift) wrong++;
        if (between){ shown++; seen[q.pose] = 1; if (!(pLater.pose === p.pose && pLater.frame === p.frame + 1)) early++; } } }
    MD.isoAssets.library = lib0;
    const pass = ph => { MD.isoAssets.library = () => metas[24]; const r = ACT.poseFor({ movement: 'idle', speedMs: 0, action: 'pass', actionPhase: ph, actionDetail: {}, x: 0.5, y: 0.5 }, { dir: 'S', cyc: 0 }, 10); MD.isoAssets.library = lib0; return r.pose + ':' + r.frame; };
    ok(wrong === 0 && early === 0 && shown > 0 && Object.keys(seen).length >= 9 && b2seen.lowdive && b2seen.parrymid, `in play, every action shows the game's own key picture at the game's own moment (${n3} phases of eighteen actions, a goalkeeper's dive, parry and catch among them, compared with the painted library; a parry below ${MV.RULE.PARRY_LOW} m by the way down and the low parry, one below ${MV.RULE.PARRY_HIGH} m by the parry at the waist: stage B2), and each kind of half-way picture seen (${Object.keys(seen).sort().join(', ')}) appears only in the last ${MV.RULE.LEAD} of phase before the next key picture`);
    ok(pass(0.59) === 'kick:1' && pass(0.52) === 'kick_b:0' && pass(0.49) === 'kick:0' && pass(0.56) === 'kick:1', 'a pass: the ball leaves the foot at phase 0.59 with the contact picture showing, as before; the half-way picture is the instant before it'); }
  ok(MV.active() === null && MV.count('walk') === 0, 'with no style of its own being drawn, nothing of this is used: the painted library is drawn as before'); }

// ---- its place ----
{ const files = fs.readdirSync(R(D)).sort(); const allowed = files.every(f => f === 'inherit' || /^blender-(24|16|12)\.(png|json)$/.test(f));
  ok(allowed && files.length === 7 && fs.readFileSync(R(D + '/inherit'), 'utf8').trim() === 'E', 'the Blender style is a folder of its own: its library at three sizes and a note that everything else comes from the painted style, E. It holds no file that would stand in front of one of E\'s');
  const game = fs.readFileSync(R('index.html'), 'utf8'); const sets = (/isoAssetData = \{/.test(game)? (game.match(/"([A-Z][A-Z0-9]*)\/(24|16|12)":\{"manifest"/g) || []) : []).map(s => s.split('"')[1]);
  // John, 4 December 2026: "Blender D2 should become the default player style for all subsequent development builds", and for
  // a release "only the Blender player library rather than unnecessarily carrying two complete sets of player artwork"
  const painted = ['"players":"data:', '"keepers":"data:', '"patterns":"data:', '"overrides":"data:', '"overridesKeepers":"data:'].filter(k => game.includes(k));
  ok(sets.join() === 'D/24,D/16,D/12' && game.includes('"blenderMeta":') && /isoDefaultStyle = "D"|isoDefaultStyle = 'D'|isoDefaultStyle="D"/.test(game) && painted.length === 0 && metas[24].complete === true, 'the game as built (python3 build.py) is the Blender style alone: its library, marked complete, and none of the painted players\' sheets; the painted library stays in the repository and builds with ISO_STYLES=E' + (painted.length? ' | still carried: ' + painted.join(' ') : ''));
  ok(fs.existsSync(R('assets/matchday/isometric/E/overrides-24.png')) && fs.existsSync(R('assets/matchday/isometric/B/players-24.png')), 'the painted player library is still in the repository, as a historical reference and a recoverable fallback'); }
console.log(`${checks} checks, ${fails} failures`); console.log(fails? 'BLENDER LIBRARY TESTS FAILED' : 'ALL BLENDER LIBRARY TESTS PASSED'); process.exit(fails? 1 : 0);
