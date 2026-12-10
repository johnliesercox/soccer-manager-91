'use strict';
// Stage D, D-c (John, 10 December 2026): are the people in a significant moment framed, at every stage size? The camera is run as the
// game runs it (follow, 60 frames a second, the scale chosen per highlight) through the highlights of matches that have the moments,
// and for each kind of moment the frames in which every one of its people is in view are counted:
//   offside        the man caught offside, and the linesman once his flag is up
//   consultation   the referee and the linesman as they talk (from his arrival to the decision)
//   confrontation  the two men squaring up and the referee between them (from a second after it starts)
//   ball           in view whenever it is in play (a celebration aside)
//   substitution   the man going off and the man coming on (a match with the substitution rules on)
//   shot           the striker and both posts at the strike, the goalkeeper and both posts as it arrives
// and how far the camera moves and how often its scale changes (no unnecessary zoom or pan).
//   node tools/camera-framing.js [--variant close|ground|off] [--json]
const path = require('path'), ROOT = path.join(__dirname, '..');
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback','sprites','renderers/iso-projection','iso-sprites','iso-assets','renderers/iso-pitch','renderers/iso-stadium','renderers/iso-camera']) require(path.join(ROOT, 'src/matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, PR = MD.iso.projection, CAM = MD.iso.camera;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0? process.argv[i + 1] : d; };
const V = arg('variant', null); if (V) MD.STYLE.dcCam = V==='off'? false : V;
const VIEWS = [
  { name: 'phone portrait 360x640', w: 336, h: 396, closeP: 16, wideP: 12 },
  { name: 'phone portrait 390x664', w: 366, h: 411, closeP: 16, wideP: 12 },
  { name: 'phone landscape 844x390', w: 820, h: 203, closeP: 24, wideP: 16 },
  { name: 'desktop 1366x768', w: 904, h: 619, closeP: 24, wideP: 16 },
  { name: 'desktop 1920x1080', w: 1164, h: 756, closeP: 24, wideP: 16 },
];
const visible = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z||0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };
// matches with the moments: seed 1995 (rules off) and 1996 (substitution rules on), only those with something to look at
function pick(seed, weeks, subs){ E.CFG.SUBS.on = subs; const st = E.newGame({ seed, managers: ['Probe'], gameId: 'cf-' + seed }); const out = [];
  for (let w = 0; w < weeks && out.length < 40; w++){ const ms = E.advanceWeek(st); for (const m of ms){ if (!m.stats || out.length >= 40) continue;
    const dr = m.stats.dr || []; if (!(dr.some(e => e[0]!==0 || e[5]) || (subs && out.length % 3===0))) continue;
    try { out.push(MD.withTimeline(MD.capture(st, m, Object.assign({}, st.lastWeekInfo)))); } catch(e){} } }
  E.CFG.SUBS.on = false; return out; }
const sample = [...pick(1995, 14, false), ...pick(1996, 10, true)];
const out = { variant: V || 'game', matches: sample.length, views: {} };
for (const v of VIEWS){
  const T = { offside: [0, 0], consultation: [0, 0], confrontation: [0, 0], substitution: [0, 0], strike: [0, 0], arrival: [0, 0], ball: [0, 0], frames: 0, pan: 0, scaleChanges: 0, highlights: 0 };
  for (const p of sample){
    const scene = MD.createScene(p), map = MD.createPlayback(p).timeMap();
    const talks = p.events.filter(e => e.type===EV.CONSULT).map(e => [e.talkAt, e.decideAt]), squares = p.events.filter(e => e.type===EV.CONFRONTATION).map(e => [e.startAt + 1, e.until]), inW = (W, t) => W.some(w => t >= w[0] && t <= w[1]);
    for (const seg of map.segs){ if (seg.ff) continue; T.highlights++;
      const state = { anim: {} }; let first = true, lx = 0, ly = 0, lastP = null, lastShot = null;
      for (let t = seg.a; t <= seg.b; t += 1/60){
        const s = scene.getSceneAt(t), P = CAM.chooseP(state, s, { a: seg.a, b: seg.b }, v.w, v.h, v.closeP, v.wideP, first);
        if (!first && P!==lastP) T.scaleChanges++; lastP = P;
        const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/60, first, P);
        if (!first && !state.snapped) T.pan += Math.hypot(cam.ox - lx, cam.oy - ly)/P;   // metres of ground the view crossed
        lx = cam.ox; ly = cam.oy; first = false; T.frames++;
        const pts = s.frame || [], has = w => pts.some(q => q.what===w), allIn = ws => pts.filter(q => ws.includes(q.what)).every(q => visible(q, cam, v.w, v.h));
        const count = (k, ws) => { T[k][1]++; if (allIn(ws)) T[k][0]++; };
        if (!has('scorer') && s.live && s.ball.state!=='dead'){ T.ball[1]++; if (visible({ x: s.ball.x, y: s.ball.y, z: Math.max(0, s.ball.z||0)*PR.BALL_Z_M }, cam, v.w, v.h)) T.ball[0]++; }
        if (has('offside')) count('offside', ['offside', 'linesman']);
        else if (has('confront') && inW(squares, t)) count('confrontation', ['offender', 'confront', 'referee']);
        else if (has('linesman') && has('referee') && inW(talks, t)) count('consultation', ['referee', 'linesman']);
        if (has('change')) count('substitution', ['change']);
        if (s.ball.inFlight && s.ball.actionId!==lastShot && has('striker')){ lastShot = s.ball.actionId; count('strike', ['striker']); }
        if (!s.ball.inFlight && lastShot && s.ball.actionId===lastShot && has('post')){ lastShot = null; T.arrival[1]++; const k = pts.filter(q => q.what==='post' || q.what==='keeper'); if (k.every(q => visible(q, cam, v.w, v.h))) T.arrival[0]++; }
      } } }
  const pc = a => a[1]? +(100*a[0]/a[1]).toFixed(1) : null;
  out.views[v.name] = { frames: T.frames, highlights: T.highlights, ball: pc(T.ball), offside: pc(T.offside), consultation: pc(T.consultation), confrontation: pc(T.confrontation), substitution: pc(T.substitution), strike: pc(T.strike), arrivalPostsKeeper: pc(T.arrival),
    counts: { offside: T.offside[1], consultation: T.consultation[1], confrontation: T.confrontation[1], substitution: T.substitution[1], strikes: T.strike[1], arrivals: T.arrival[1] },
    panMetresPerMinute: +(T.pan/(T.frames/3600)).toFixed(1), scaleChangesPerHighlight: +(T.scaleChanges/T.highlights).toFixed(3) };
}
if (process.argv.includes('--json')) console.log(JSON.stringify(out, null, 1));
else { console.log(`camera framing, ${out.variant}: ${out.matches} matches`); for (const [k, r] of Object.entries(out.views)) console.log(`  ${k}: ball ${r.ball}%, offside ${r.offside}%, consultation ${r.consultation}%, confrontation ${r.confrontation}%, substitution ${r.substitution}%, strike ${r.strike}%, arrival (posts and keeper) ${r.arrivalPostsKeeper}%; pan ${r.panMetresPerMinute} m a minute, ${r.scaleChangesPerHighlight} scale changes a highlight ${JSON.stringify(r.counts)}`); }
