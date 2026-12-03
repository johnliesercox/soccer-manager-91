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
{ const m = metas[24]; const HAIRS = [0, 1, 2]; let missing = [], cells = 0;
  for (const spr of [24, 16, 12]){ const keys = new Set(metas[spr].rows.map(r => r[0]));
    for (const [pose, n] of Object.entries(metas[spr].poses)) for (let f = 0; f < n; f++) for (const h of HAIRS) for (const pre of ['', 'gk|']){ const k = `${pre}${pose}|${f}|${h}`; cells += 8; if (!keys.has(k)) missing.push(spr + ':' + k); }
    ok(metas[spr].lock === lock.id && metas[spr].model === 'd2', `the size ${spr} sheet was made under the lock ${lock.id}`);
    ok(JSON.stringify(metas[spr].poses) === JSON.stringify(m.poses) && JSON.stringify(metas[spr].moves) === JSON.stringify(m.moves) && metas[spr].rows.length === m.rows.length && metas[spr].dirs.join() === 'E,SE,S,SW,W,NW,N,NE', `the size ${spr} index names the same poses, movement and eight headings as the others`);
    const png = fs.readFileSync(R(`${D}/blender-${spr}.png`)); const w = png.readUInt32BE(16), h = png.readUInt32BE(20); const fit = metas[spr].rows.every(([k, y, cw, ch, feet]) => y >= 0 && y + ch <= h && cw*8 <= w && feet > 0 && feet <= ch); const stacked = metas[spr].rows.every((r, i, a) => i === 0? r[1] === 0 : r[1] === a[i-1][1] + a[i-1][3]);
    ok(fit && stacked, `the size ${spr} sheet (${w} x ${h}) holds every row its index names, one under another`); }
  ok(missing.length === 0, `every pose is whole: ${Object.entries(m.poses).map(([p, n]) => p + ' ' + n).join(', ')} frames, each for three hairstyles, outfield and goalkeeper, eight headings, three sizes (${cells} pictures)` + (missing.length? ' | missing: ' + missing.slice(0, 6).join(', ') : ''));
  ok(m.moves.walk === 'walk' && m.moves.run === 'stride' && m.moves.start === 'accel' && m.poses.walk === 8 && m.poses.stride === 12 && m.poses.accel === 6 && m.poses.idle === 1, 'checkpoint 1 is all there: standing, the eight-frame walk, the twelve-frame run and the six-frame sprint start');
  ok(m.keeperHair === true, 'a goalkeeper has a row for each hairstyle (the painted library has one hairstyle for goalkeepers)'); }
// the skeletons the game holds are the ones the pictures were rendered from
{ globalThis.window = undefined; globalThis.Matchday = {}; for (const f of ['schema', 'sprites', 'renderers/iso-projection', 'iso-sprites', 'iso-moves']) require(R('src/matchday/' + f + '.js'));
  const MV = globalThis.Matchday.isoMoves; const joints = J('tools/visual-rnd/stage-r/joints-r.json'); let worst = 0, n = 0;
  for (const [name, count] of Object.entries(MV.SOURCE)) for (let f = 0; f < count; f++){ const a = MV.source(name, f), b = joints.poses[name + ':' + f].joints; for (const k of Object.keys(b)){ if (!Array.isArray(b[k])){ if (b[k] !== a[k]) worst = 1; continue; } for (let i = 0; i < b[k].length; i++){ worst = Math.max(worst, Math.abs(a[k][i] - b[k][i])); n++; } } }
  ok(worst < 1e-9 && n > 1000, `the game's skeletons for the walk, the run and the sprint start are the ones the pictures were rendered from (${n} coordinates, largest difference ${worst.toExponential(1)} m)`);
  const frames = J(LIB + '/frames-library.json'); const lost = frames.groups.flatMap(g => g.frames).filter(k => !joints.poses[k]); ok(lost.length === 0 && frames.groups.length >= 84, `every grid the library renders (${frames.groups.length}) has its pose in the joints file`);
  // the same foot leads in the walk and in the run at every point of the game's cycle, so a change of pace does not change feet
  const lead = j => { const d = j.footL[0] - j.footR[0]; return Math.abs(d) <= 0.1? 0 : Math.sign(d); }; let clash = 0;
  for (let i = 0; i < 240; i++){ const u = i/240; const a = lead(MV.source('walk8', Math.floor(u*8))), b = lead(MV.source('stride', Math.floor(u*12))), c = lead(MV.source('accel', Math.floor(u*6))); if ((a && b && a !== b) || (b && c && b !== c)) clash++; }
  ok(clash === 0, 'the walk, the run and the sprint start keep the same foot forward at every point of the cycle (no change of feet on a change of pace)');
  ok(MV.active() === null && MV.count('walk') === 0, 'with no style of its own being drawn, nothing of this is used: the painted library is drawn as before'); }

// ---- its place ----
{ const files = fs.readdirSync(R(D)).sort(); const allowed = files.every(f => f === 'inherit' || /^blender-(24|16|12)\.(png|json)$/.test(f));
  ok(allowed && files.length === 7 && fs.readFileSync(R(D + '/inherit'), 'utf8').trim() === 'E', 'the Blender style is a folder of its own: its library at three sizes and a note that everything else comes from the painted style, E. It holds no file that would stand in front of one of E\'s');
  const game = fs.readFileSync(R('index.html'), 'utf8'); const sets = (/isoAssetData = \{/.test(game)? (game.match(/"([A-Z][A-Z0-9]*)\/(24|16|12)":\{"manifest"/g) || []) : []).map(s => s.split('"')[1]);
  ok(sets.join() === 'E/24,E/16,E/12' && !game.includes('"blenderMeta":'), 'the game as built for release carries the painted style alone: the Blender library is in review builds only until John approves it'); }
console.log(`${checks} checks, ${fails} failures`); console.log(fails? 'BLENDER LIBRARY TESTS FAILED' : 'ALL BLENDER LIBRARY TESTS PASSED'); process.exit(fails? 1 : 0);
