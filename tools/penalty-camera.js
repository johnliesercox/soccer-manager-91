#!/usr/bin/env node
// Stage B3: what the camera keeps in view through a penalty (the taker, the ball, the goalkeeper, both posts) in the last four
// seconds before the kick, and both posts while the ball flies, on the stage of each viewport preset (as tools/freekick-camera.js),
// over the penalties of the first N matches of seed 1991. The phones are measured with the camera the highlight has and with the
// wider camera that zooms out when it must (the B2 closeout, kept for penalties: John, 5 December 2026, 17:13).
//   node tools/penalty-camera.js [N=200]
'use strict';
const path = require('path'); const R = path.join(__dirname, '..'); const A = require(path.join(__dirname, 'ball-audit.js')); const MD = globalThis.Matchday; const EV = MD.EVENT;
for (const f of ['renderers/iso-camera']) require(R + '/src/matchday/' + f + '.js');
const PR = MD.iso.projection, CAM = MD.iso.camera;
const VIEWS = [{ name: 'phone 360x640', w: 336, h: 396, closeP: 16, wideP: 12 }, { name: 'phone 390x664', w: 366, h: 411, closeP: 16, wideP: 12 }, { name: 'phone 360x640, wider camera', w: 336, h: 396, closeP: 16, wideP: 12, zoom: true }, { name: 'phone 390x664, wider camera', w: 366, h: 411, closeP: 16, wideP: 12, zoom: true }, { name: 'landscape 844x390', w: 820, h: 203, closeP: 24, wideP: 16 }, { name: 'landscape 844x390, wider camera', w: 820, h: 203, closeP: 24, wideP: 16, zoom: true }, { name: 'desktop 1366x768', w: 904, h: 619, closeP: 24, wideP: 16 }];
const visible = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };
const pres = A.matches(1991, +(process.argv[2]||200)).filter(p => p.events.some(e => e.type===EV.PENALTY));
const T = {}; for (const v of VIEWS) T[v.name] = { wait: 0, all: 0, taker: 0, keeper: 0, goal: 0, kick: 0, kickGoal: 0, kicks: 0, zoomed: 0, minP: Infinity };
for (const p of pres){ const sc = MD.createScene(p);
  for (const g of p.events.filter(e => e.type===EV.PENALTY)){ const ws = sc.windows.filter(w => w.kind==='penalty' && w.fk.eventId===g.id); if (!ws.length) continue; const f = ws[0].fk;
    const a = ws[0].from, L = f.kickAt, K = f.arriveAt;
    for (const v of VIEWS){ const S = T[v.name]; const state = { anim: {} }; let first = true, zoomed = false; const seg = { a: a - 1, b: K + 2 }; S.kicks++;
      for (let t = a - 1; t <= K + 0.3; t += 1/30){ const s = sc.getSceneAt(t); const base = CAM.chooseP(state, s, seg, v.w, v.h, v.closeP, v.wideP, first); const z = v.zoom? CAM.fkZoom(s, base, v.w, v.h) : null; const P = z? z.P : base;
        if (z && z.P < base){ zoomed = true; S.minP = Math.min(S.minP, z.P); }
        const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/30, first, P, !!v.zoom); first = false;
        if (t < L - 4 || t > K + 0.01) continue; const at = id => s.players.find(q => q.id===id);
        const inV = q => q && visible(q, cam, v.w, v.h); const posts = [0.5 - 3.66/68, 0.5 + 3.66/68].map(y => ({ x: f.gx, y, z: 2.44 }));
        if (t <= L){ S.wait++; const all = inV(at(f.taker)) && inV(s.ball) && (!f.keeper || inV(at(f.keeper))) && posts.every(q => inV(q)); if (all) S.all++;
          if (inV(at(f.taker))) S.taker++; if (!f.keeper || inV(at(f.keeper))) S.keeper++; if (posts.every(q => inV(q))) S.goal++; }
        else { S.kick++; if (posts.every(q => inV(q))) S.kickGoal++; } }
      if (zoomed) S.zoomed++; } } }
const pc = (a, b) => (100*a/Math.max(1, b)).toFixed(0) + '%';
console.log(`penalty camera: ${T[VIEWS[0].name].kicks} penalties in ${pres.length} matches`);
for (const v of VIEWS){ const S = T[v.name]; console.log(`${v.name}: the last 4 s before the kick: all four ${pc(S.all, S.wait)} (taker ${pc(S.taker, S.wait)}, keeper ${pc(S.keeper, S.wait)}, both posts ${pc(S.goal, S.wait)}); both posts while the ball flies ${pc(S.kickGoal, S.kick)}${v.zoom? `; zoomed out for ${S.zoomed} of ${S.kicks} (down to ${S.minP===Infinity? '-' : S.minP} pixels a metre)` : ''}`); }
