'use strict';
// Stage Q, Q-c2 (John, 19 December 2026, 10:17: "All graphical frame checksums, scene fingerprints and authoritative game
// fingerprints must remain identical"). A strict fingerprint of what the FIXED SET OF MATCHES (tools/qc-fixture.js) draws, for the
// optimisation work of Q-c2: for every match, everything the scene gives the viewer every quarter second (getSceneAt, the whole
// of it: players, ball, officials and all else, every number to six decimal places), and the scene's own data (everything on it
// that is not a function). Customer rules: the 40 whole matches. Rules on: the 16 first halves and the 16 whole matches built for
// the second half. An optimisation that changes nothing changes no fingerprint. It complements, and does not replace, the
// existing scene and game fingerprints and the frame checksums, which the full regression keeps.
//   node tools/qc-fingerprint.js <site dir> <fixture.json> --json out.json        record
//   node tools/qc-fingerprint.js <site dir> <fixture.json> --compare ref.json     compare (exit code 1 if any differs)
const path = require('path'), fs = require('fs');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv[0]), FX = JSON.parse(fs.readFileSync(argv[1], 'utf8'));
const E = require(SITE + '/engine.js'); globalThis.Engine = E;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(SITE + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday;
const h = s => { let a = 2166136261; for (let i = 0; i < s.length; i++){ a ^= s.charCodeAt(i); a = Math.imul(a, 16777619) >>> 0; } return a.toString(16) + ':' + s.length; };
const rep = (k, v) => typeof v === 'function'? undefined : (typeof v === 'number' && isFinite(v))? +v.toFixed(6) : v;
const seen = new WeakSet(); const own = sc => { const o = {}; for (const k of Object.keys(sc)) if (typeof sc[k] !== 'function') o[k] = sc[k]; return o; };
const safe = x => { try { return JSON.stringify(x, rep); } catch (e) { return 'unserialisable:' + e.message; } };
const print = (p, label) => { const sc = MD.createScene(MD.withTimeline(JSON.parse(JSON.stringify(p)))); let frames = 2166136261, n = 0; const parts = [];
  for (let t = 0; t <= sc.duration + 1e-9; t += 0.25){ parts.push(safe(sc.getSceneAt(t))); n++; if (parts.length >= 400){ frames = h(frames + parts.join('|')); parts.length = 0; } }
  frames = h(frames + parts.join('|'));
  return { id: p.matchId, label, frames, data: h(safe(own(sc))), samples: n }; };
const out = [];
const was = E.CFG.SUBS.on;
E.CFG.SUBS.on = false; for (const x of FX.whole) out.push(print(x.pres, 'whole'));
E.CFG.SUBS.on = true; for (const x of FX.halves){ out.push(print(x.first, 'first half')); out.push(print(x.whole, 'whole for the second half')); }
E.CFG.SUBS.on = was;
const cmp = opt('compare', '');
if (cmp){ const ref = JSON.parse(fs.readFileSync(cmp, 'utf8')); const diff = out.filter((o, i) => !ref[i] || ref[i].id !== o.id || ref[i].label !== o.label || ref[i].frames !== o.frames || ref[i].data !== o.data);
  console.log(diff.length? 'DIFFERENT: ' + diff.map(d => `${d.id} (${d.label})`).join(', ') : `the same: ${out.length} scenes (40 whole, 16 first halves, 16 whole for the second half), every quarter second, and the scenes' data`);
  process.exit(diff.length? 1 : 0); }
const js = opt('json', ''); if (js) fs.writeFileSync(js, JSON.stringify(out)); console.log(`recorded ${out.length} scenes, ${out.reduce((s, o) => s + o.samples, 0)} moments`);
