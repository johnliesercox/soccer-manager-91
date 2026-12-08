#!/usr/bin/env node
// Stage S, S-d: what the camera keeps in view while play is stopped for a change or an injury (the substitute coming on and
// the man going off, from half a second before the change to nine seconds after; the man down while he is down), on the stage
// of each viewport preset (as tools/penalty-camera.js), over the second-half changes and injuries of the first N weeks of a
// rules-on game (seed 5).   node tools/subs-camera.js [weeks=2]
'use strict';
const path = require('path'); const R = path.join(__dirname, '..');
const E = require(R + '/engine.js'); E.CFG.SUBS.on = true; globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','renderers/iso-projection','renderers/iso-camera']) require(R + '/src/matchday/' + f + '.js');
const MD = globalThis.Matchday, PR = MD.iso.projection, CAM = MD.iso.camera, EV = MD.EVENT;
const VIEWS = [{ name: 'phone 360x640', w: 336, h: 396, closeP: 16, wideP: 12 }, { name: 'landscape 844x390', w: 820, h: 203, closeP: 24, wideP: 16 }, { name: 'desktop 1366x768', w: 904, h: 619, closeP: 24, wideP: 16 }];
const visible = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, 1, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };
const st = E.newGame({ seed: 5, managers: ['A'], gameId: 'x' }); const T = {}; for (const v of VIEWS) T[v.name] = { on: 0, off: 0, n: 0, down: 0, nd: 0 };
let subs = 0, injuries = 0;
for (let w = 0; w < (+process.argv[2] || 2); w++) for (const m of E.advanceWeek(st)){ if (!m.S || !m.S.changes.some(l => l.length)) continue;
  const p = MD.withTimeline(MD.capture(st, m, {})); const sc = MD.createScene(p);
  for (const e of p.events.filter(x => (x.type===EV.SUBSTITUTION && x.why!=='half-time') || x.type===EV.INJURY)){
    const inj = e.type===EV.INJURY; if (inj) injuries++; else subs++;
    const a = e.matchSecond - 0.5, b = inj? e.until - 3 : e.matchSecond + 9;
    for (const v of VIEWS){ const S = T[v.name]; const state = { anim: {} }; let first = true; const seg = { a: a - 3, b: b + 1 };
      for (let t = a - 3; t <= b; t += 1/30){ const s = sc.getSceneAt(t); const P = CAM.chooseP(state, s, seg, v.w, v.h, v.closeP, v.wideP, first);
        const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/30, first, P, false); first = false; if (t < a + 1.5) continue;   // a second and a half for the camera to get there
        const at = id => s.players.find(q => q.id===id);
        if (inj){ S.nd++; if (visible(at(e.playerId), cam, v.w, v.h)) S.down++; }
        else { S.n++; if (visible(at(e.onId), cam, v.w, v.h)) S.on++; if (visible(at(e.playerId), cam, v.w, v.h)) S.off++; } } } } }
const pc = (a, b) => (100*a/Math.max(1, b)).toFixed(0) + '%';
console.log(`subs camera: ${subs} changes and ${injuries} injuries in play`);
for (const v of VIEWS){ const S = T[v.name]; console.log(`${v.name}: the substitute in view ${pc(S.on, S.n)}, the man going off ${pc(S.off, S.n)}; the man down ${pc(S.down, S.nd)}`); }
