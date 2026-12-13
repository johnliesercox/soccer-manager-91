#!/usr/bin/env node
'use strict';
// The foot-slip measure (Milestone 4, Stage A2). What "gliding" is, in numbers, for the men as the isometric view draws
// them: for every moving player, frame by frame at thirty pictures a second,
//   steps a second    how fast the legs turn over (a footballer takes about three running, about two walking)
//   held for          how far a man travels while his picture does not change (two frames of the run cycle are the same
//                     pose, so "the same picture" is judged by the skeleton, not the frame number)
//   foot slide        how far the foot on the ground slides along the grass, per metre he travels: the body moves on over
//                     a foot that should be planted. A sprite with three leg positions can never bring this to nothing;
//                     the measure says how much there is and whether a change made it better or worse.
// by walking, jogging, running and sprinting. The pictures come from the game's own code (iso-actors.js poseFor and the
// state it keeps per actor), so the measure follows the game.
//   node tools/foot-slip.js [--root <a checkout>] [--matches 8] [--windows 60] [--json out.json] [--style D]
// --style measures the men as a style with its own movement draws them (the Blender library, style D: its sheet's index
// under assets/matchday/isometric/D names its walk, run and sprint start; --library <a .json> reads another index).
// It also counts every change of movement (standing, walking, running, the sprint start): how far the feet jump between
// the last picture of one and the first of the next, and how often the leading foot changes sides in that one step.
// --root measures another checkout (the Milestone 3 one, say) with the same matches, for a before and after.
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0? args[i + 1] : d; };
const ROOT = path.resolve(opt('root', path.join(__dirname, '..'))); const MATCHES = +opt('matches', 8), WINDOWS = +opt('windows', 60), JSONOUT = opt('json', '');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
for (const f of ['sprites.js', 'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-actors.js']) if (fs.existsSync(path.join(ROOT, 'src/matchday', f))) (0, eval)(fs.readFileSync(path.join(ROOT, 'src/matchday', f), 'utf8'));
const MD = globalThis.Matchday; const ACT = MD.iso.actors, SP = MD.isoSprites; const GAIT = ACT.GAIT || null;
const STYLE = opt('style', ''), LIBRARY = opt('library', STYLE? path.join(ROOT, 'assets/matchday/isometric', STYLE, 'blender-24.json') : '');
const LIB = LIBRARY? (f => f === 'compare'? require(path.join(ROOT, 'tools/blender-library/compare-index.js'))(ROOT, 24) : JSON.parse(fs.readFileSync(f, 'utf8')))(LIBRARY) : null;   // (--library compare: the comparison library, the game's pictures with the ones the longer strides replaced beside them; with --stride old it is drawn in those)
if (opt('stride') === 'old') MD.STYLE.qb1Stride = false; if (LIB){ if (!MD.isoMoves) throw new Error('this checkout has no iso-moves.js'); MD.isoAssets.library = () => LIB; }
const poseOf = (name, frame) => (LIB && MD.isoMoves)? MD.isoMoves.pose(name, frame) : SP.pose(name, frame); const countOf = name => (LIB && LIB.poses[name]) || SP.POSES[name] || 1;
const LOCO = { run: 1, walk: 1, runcheer: 1 }; if (LIB) for (const k of Object.values(LIB.moves)) LOCO[k] = 1; if (LIB && LIB.poses && LIB.poses.sprint) LOCO.sprint = 1;   // (stage C1: the sprint is a movement of its own)
globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
const FPS = 30, DT = 1/FPS, WIN = 3.0;
// one signature per distinct picture of a pose, and where its feet are
const sigCache = {}; const sigOf = (pose, frame) => { const k = pose + ':' + frame; if (!sigCache[k]){ const j = poseOf(pose, frame); const L = j.footL, R = j.footR;
  const round = v => Array.isArray(v)? v.map(x => Math.round(x*1000)/1000) : v; const jr = {}; for (const q of Object.keys(j)) jr[q] = round(j[q]);   // two frames a rounding error apart are one picture
  sigCache[k] = { sig: pose + '|' + JSON.stringify(jr), apart: Math.abs(L[0] - R[0]) > 0.1, L, R }; } return sigCache[k]; };
const CLASSES = ['walk', 'jog', 'run', 'sprint']; const T = {}; for (const c of CLASSES) T[c] = { time: 0, dist: 0, steps: 0, holds: [], slide: 0, slideDist: 0, stances: 0 };
let matches = 0; const CH = {}; const HAVE = (LIB && LIB.rows)? new Set(LIB.rows.map(r => r[0])) : null, ASKED = {}, LACKS = {};   // with a style's index: every picture the game asks for, and any the library does not hold
const st = E.newGame({ seed: 4242, userClub: 3 });
outer: for (let w = 0; w < 6; w++){ const res = E.advanceWeek(st);
  for (let i = 0; i < res.length; i += 7){ if (matches >= MATCHES) break outer;
    const p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); const scene = MD.createScene(p); const end = p.events[p.events.length - 1].matchSecond; matches++;
    for (let k = 0; k < WINDOWS; k++){
      const t0 = 5 + (end - 10 - WIN)*k/(WINDOWS - 1); const A = {};
      for (let f = 0; f <= WIN*FPS; f++){
        const t = t0 + f*DT; const s = scene.getSceneAt(t);
        for (const pl of s.players){ if (pl.sentOff) continue;
          let a = A[pl.id]; if (!a){ a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y, hold: 0, sig: null, planted: null, footFirst: 0, footLast: 0, stanceDist: 0, s: 0 }; }
          const moved = Math.hypot((pl.x - a.lx)*105, (pl.y - a.ly)*68); const cut = moved >= 12;
          if (!cut){ a.dist += moved; if (GAIT) GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y;
          const pf = ACT.poseFor(pl, a, t); const loco = !!LOCO[pf.pose]; const mv = pl.movement;
          if (HAVE){ const key = (pl.role === 'GK'? 'gk|' : '') + pf.pose + '|' + (pf.frame % countOf(pf.pose)) + '|0'; ASKED[key] = (ASKED[key] || 0) + 1; if (!HAVE.has(key)) LACKS[key] = (LACKS[key] || 0) + 1; }
          // a change of movement: the feet's jump from the last picture of one to the first of the next
          { const now = sigOf(pf.pose, pf.frame % countOf(pf.pose)); const was = a.last; const cls = p => (LOCO[p] || p === 'idle')? p : 'a ball action'; const base = p => p.replace(/_b$/, '');
            if (now && was && !cut && f > 0 && (was.pose !== pf.pose || (was.frame !== pf.frame && !LOCO[pf.pose]))){
              const inside = !LOCO[pf.pose] && pf.pose !== 'idle' && base(was.pose) === base(pf.pose); const key = inside? 'within a ball action, a change of picture' : cls(was.pose) + ' to ' + cls(pf.pose);
              const x = CH[key] || (CH[key] = { n: 0, jump: 0, swaps: 0 }); const d = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
              x.n++; x.jump += (d(was.g.L, now.L) + d(was.g.R, now.R))/2; const lead = g => Math.abs(g.L[0] - g.R[0]) > 0.1? Math.sign(g.L[0] - g.R[0]) : 0; if (!inside && lead(was.g) && lead(now) && lead(was.g) !== lead(now)) x.swaps++; }
            a.last = (now && !cut)? { pose: pf.pose, frame: pf.frame, g: now } : null; }
          if (!loco || !T[mv] || cut || f === 0){ if (a.sig && a.cls && a.hold > 0) T[a.cls].holds.push(a.hold); a.sig = null; a.hold = 0; a.planted = null; a.both = false; a.stanceDist = 0; continue; }
          const c = T[mv]; const g = sigOf(pf.pose, pf.frame % countOf(pf.pose)); c.time += DT; c.dist += moved; a.s += moved;
          if (g.sig !== a.sig){ if (a.sig && a.hold > 0) T[a.cls].holds.push(a.hold); if (a.sig && g.apart && !LIB) c.steps++; a.sig = g.sig; a.hold = 0; }
          a.hold += moved; a.cls = mv;
          // the foot on the ground: the lower one; with both down (the feet passing), the foot that was in the air has just
          // landed and takes the weight
          const lowL = g.L[2] < g.R[2] - 0.01, lowR = g.R[2] < g.L[2] - 0.01; const both = !lowL && !lowR;
          const planted = lowL? 'L' : lowR? 'R' : ((a.both && a.planted)? a.planted : (a.planted === 'L'? 'R' : a.planted === 'R'? 'L' : 'L')); a.both = both;
          const fw = a.s + g[planted][0];
          // one stance: from the frame a foot takes the weight to the frame the other does. The foot should not move over the
          // ground in that time; how far it does (start to end, so a pose changing under a planted foot is not counted twice)
          // is the slide of that step
          if (a.planted !== planted){ if (LIB && a.planted) c.steps++;   // a style with more pictures to a step: a step is a change of the standing foot
            if (a.planted && a.stanceDist > 0){ const x = T[a.stanceCls]; x.slide += Math.abs(a.footLast - a.footFirst); x.slideDist += a.stanceDist; x.stances++; } a.footFirst = fw; a.stanceDist = 0; a.stanceCls = mv; }
          else a.stanceDist += moved;
          a.planted = planted; a.footLast = fw;
        }
      }
    }
  } }
const pct = (xs, q) => { if (!xs.length) return 0; const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q*s.length))]; };
const out = { root: ROOT, gait: GAIT? 'cadence' : 'fixed stride', style: LIB? (STYLE || LIBRARY) : 'the painted library', matches, classes: {}, changes: {} };
console.log(`${matches} matches, ${WINDOWS} three-second windows each, ${FPS} pictures a second (${out.gait})`);
console.log('            share   speed   steps/s   held: mean    95%     foot slide: a step   per metre');
const total = CLASSES.reduce((a, c) => a + T[c].time, 0);
for (const c of CLASSES){ const x = T[c]; if (!x.time) continue;
  const row = { share: x.time/total, speed: x.dist/x.time, stepsPerSecond: x.steps/x.time, holdMean: x.holds.reduce((a, b) => a + b, 0)/Math.max(1, x.holds.length), hold95: pct(x.holds, 0.95), slidePerMetre: x.slideDist? x.slide/x.slideDist : 0, slidePerStep: x.stances? x.slide/x.stances : 0 };
  out.classes[c] = row;
  console.log(`${c.padEnd(8)}   ${(row.share*100).toFixed(0).padStart(3)}%   ${row.speed.toFixed(2)}    ${row.stepsPerSecond.toFixed(2)}      ${row.holdMean.toFixed(2)} m   ${row.hold95.toFixed(2)} m       ${row.slidePerStep.toFixed(2)} m       ${row.slidePerMetre.toFixed(2)} m`); }
console.log('changes of movement              count   feet jump   leading foot changes sides');
for (const k of Object.keys(CH).sort()){ const x = CH[k]; out.changes[k] = { count: x.n, jump: x.jump/x.n, swaps: x.swaps/x.n }; console.log(`${k.padEnd(42)}   ${String(x.n).padStart(6)}    ${(x.jump/x.n).toFixed(2)} m      ${(100*x.swaps/x.n).toFixed(0)}%`); }
if (HAVE){ const asked = Object.keys(ASKED).length, n = Object.values(ASKED).reduce((x, y) => x + y, 0), lacks = Object.keys(LACKS); out.asked = { kinds: asked, times: n, lacking: LACKS };
  console.log(`pictures the game asked this style for: ${n} times, ${asked} different (pose, frame, outfield or goalkeeper); not in its library: ${lacks.length}` + (lacks.length? ' (' + lacks.slice(0, 12).join(', ') + ')' : '')); }
if (JSONOUT) fs.writeFileSync(JSONOUT, JSON.stringify(out, null, 1));
