'use strict';
// Stage D, D-c (John, 10 December 2026: "the cost of replays and camera behaviour"): what the D-c camera and the goal replays cost on
// this machine, for the same matches, with D-c on and with its camera as it was at D-b (MD.STYLE.dcCam false):
//   plan      the camera's choice of scale for each highlight (done ahead, while the previous one plays), ms per highlight
//   frame     the scene and the camera for one frame, ms (the median and the slowest hundredth), in play and in a replay
//   jump      the first frame of a replay (the scene asked for a moment some seconds back), ms
//   node tools/dc-cost.js [N=16] [--json]
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback','sprites','renderers/iso-projection','iso-sprites','iso-assets','renderers/iso-pitch','renderers/iso-stadium','renderers/iso-camera']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, CAM = MD.iso.camera, N = +(process.argv[2] || 16);
const now = () => Number(process.hrtime.bigint())/1e6;
const st = E.newGame({ seed: 1991, userClub: 3 }), pres = [];
for (let w = 0; w < 6 && pres.length < N; w++){ const res = E.advanceWeek(st); for (const m of res){ if (pres.length < N && m.stats && (m.stats.homeGoals||0) + (m.stats.awayGoals||0) >= 0) pres.push(MD.withTimeline(MD.capture(st, m, st.lastWeekInfo))); } }
const q = (a, f) => { const s = a.slice().sort((x, y) => x - y); return s.length? +s[Math.min(s.length - 1, Math.floor(f*s.length))].toFixed(3) : null; };
const W = 1164, H = 756, closeP = 24, wideP = 16, out = {};
for (const [name, cam] of [['D-b camera', false], ['D-c camera', undefined]]){
  MD.STYLE.dcCam = cam; const plan = [], play = [], rep = [], jump = [];
  for (const p of pres){
    const scene = MD.createScene(p), map = MD.createPlayback(p).timeMap();
    for (const seg of map.segs){ if (seg.ff) continue; const t0 = now(); const job = CAM.planJob(scene, { a: seg.a, b: seg.b }, W, H, closeP, wideP); while (!job.step(50)); plan.push(now() - t0); }
    const scene2 = MD.createScene(p);   // a fresh scene for the frames, so the plans above do not flatter them
    for (const seg of map.segs.filter(x => !x.ff).slice(0, 6)){ const state = { anim: {} }; let first = true;
      for (let t = seg.a; t < Math.min(seg.b, seg.a + 12); t += 1/30){ const t0 = now(); const s = scene2.getSceneAt(t); const P = CAM.chooseP(state, s, { a: seg.a, b: seg.b }, W, H, closeP, wideP, first); CAM.update(state, s, W, H, 'follow', 1/30, first, P); play.push(now() - t0); first = false; } }
    for (const r of (map.replays || [])){ const state = { anim: {} }; let first = true; scene2.getSceneAt(r.at);
      for (let t = r.a; t <= r.b; t += 1/30*r.rate){ const t0 = now(); const s = scene2.getSceneAt(t); const P = CAM.chooseP(state, s, { a: r.a, b: r.b }, W, H, closeP, wideP, first); CAM.update(state, s, W, H, 'follow', 1/30, first, P); const d = now() - t0; (first? jump : rep).push(d); first = false; } }
  }
  out[name] = { highlights: plan.length, planMedianMs: q(plan, 0.5), planSlowestTenthMs: q(plan, 0.9), planTotalMsPerMatch: +(plan.reduce((a, b) => a + b, 0)/pres.length).toFixed(1),
    frameMedianMs: q(play, 0.5), frameP99Ms: q(play, 0.99), replayFrames: rep.length, replayFrameMedianMs: q(rep, 0.5), replayFrameP99Ms: q(rep, 0.99), replays: jump.length, replayFirstFrameMedianMs: q(jump, 0.5), replayFirstFrameWorstMs: q(jump, 1) };
}
MD.STYLE.dcCam = undefined;
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else for (const [k, r] of Object.entries(out)) console.log(`${k}: planning ${r.planMedianMs} ms a highlight (slowest tenth ${r.planSlowestTenthMs}, ${r.planTotalMsPerMatch} ms a match); a frame ${r.frameMedianMs} ms (1% over ${r.frameP99Ms}); in a replay ${r.replayFrameMedianMs} ms (1% over ${r.replayFrameP99Ms}); a replay's first frame ${r.replayFirstFrameMedianMs} ms (worst ${r.replayFirstFrameWorstMs}), ${r.replays} replays`);
