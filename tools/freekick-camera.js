#!/usr/bin/env node
// Stage B2: what the camera keeps in view through a direct free kick (the taker, both ends of the wall, the goalkeeper, both posts),
// on the stage of each viewport preset (the same stages as test-camera.js), over the free kicks of the first N matches of seed 1991.
//   node tools/freekick-camera.js [N=40]
'use strict';
const path = require('path'); const R = path.join(__dirname, '..'); const A = require(path.join(__dirname, 'ball-audit.js')); const MD = globalThis.Matchday; const EV = MD.EVENT;
for (const f of ['renderers/iso-camera']) require(R + '/src/matchday/' + f + '.js');
const PR = MD.iso.projection, CAM = MD.iso.camera;
const VIEWS = [{ name: 'phone 360x640', w: 336, h: 396, closeP: 16, wideP: 12 }, { name: 'phone 390x664', w: 366, h: 411, closeP: 16, wideP: 12 }, { name: 'landscape 844x390', w: 820, h: 203, closeP: 24, wideP: 16 }, { name: 'desktop 1366x768', w: 904, h: 619, closeP: 24, wideP: 16 }];
const visible = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };
const pres = A.matches(1991, +(process.argv[2]||40)).filter(p => p.events.some(e => e.type===EV.FREE_KICK));
const T = {}; for (const v of VIEWS) T[v.name] = { wait: 0, all: 0, taker: 0, wall: 0, keeper: 0, goal: 0, kick: 0, kickGoal: 0, byDist: {} };
for (const p of pres){ const sc = MD.createScene(p);
  for (const g of p.events.filter(e => e.type===EV.FREE_KICK)){ const ws = sc.windows.filter(w => w.kind==='freekick' && w.fk.eventId===g.id); if (!ws.length) continue; const f = ws[0].fk;
    const a = ws[0].from, L = f.kickAt, K = f.arriveAt; const band = g.fk.distance < 22? 'under 22' : g.fk.distance < 26? '22 to 25' : '26 and over';
    for (const v of VIEWS){ const S = T[v.name]; const state = { anim: {} }; let first = true; const seg = { a: a - 1, b: K + 2 };
      for (let t = a - 1; t <= K + 0.5; t += 1/30){ const s = sc.getSceneAt(t); const P = CAM.chooseP(state, s, seg, v.w, v.h, v.closeP, v.wideP, first); const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/30, first, P); first = false;
        if (t < L - 4 || t > K + 0.01) continue; const at = id => s.players.find(q => q.id===id);
        const inV = q => q && visible(q, cam, v.w, v.h); const posts = [0.5 - 3.66/68, 0.5 + 3.66/68].map(y => ({ x: f.gx, y, z: 2.44 }));
        if (t <= L){ S.wait++; const all = inV(at(f.taker)) && inV(at(f.wall[0])) && inV(at(f.wall[f.wall.length-1])) && (!f.keeper || inV(at(f.keeper))) && posts.every(q => inV(q)); if (all) S.all++; const bd = S.byDist[band] || (S.byDist[band] = [0, 0]); bd[1]++; if (all) bd[0]++;
          if (inV(at(f.taker))) S.taker++; if (inV(at(f.wall[0])) && inV(at(f.wall[f.wall.length-1]))) S.wall++; if (!f.keeper || inV(at(f.keeper))) S.keeper++; if (posts.every(q => inV(q))) S.goal++; }
        else { S.kick++; if (posts.every(q => inV(q))) S.kickGoal++; } } } } }
const pc = (a, b) => (100*a/Math.max(1, b)).toFixed(0) + '%';
for (const v of VIEWS){ const S = T[v.name]; console.log(`${v.name}: the last 4 s before the kick: all four ${pc(S.all, S.wait)} (taker ${pc(S.taker, S.wait)}, both ends of the wall ${pc(S.wall, S.wait)}, keeper ${pc(S.keeper, S.wait)}, both posts ${pc(S.goal, S.wait)}); by distance ${Object.entries(S.byDist).map(([k, x]) => k + ' m ' + pc(x[0], x[1])).join(', ')}; both posts while the ball flies ${pc(S.kickGoal, S.kick)}`); }
