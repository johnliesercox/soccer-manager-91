'use strict';
// Stage Q, Q-b4: the camera's short, deliberate cuts. The permanent safeguard.
//
//   node test-cuts.js
//
// John, 11 December 2026: "Rather than necessarily widening the camera to include everyone, I'd like to consider whether a
// short, deliberate camera cut to the relevant participant would provide a clearer and more engaging experience. In particular,
// when a goal is disallowed for offside, briefly showing the linesman with his flag clearly raised may be more effective than
// attempting to include both him and the attacking player in the same picture." V10: "Sometimes a player scores what appears to
// be a goal, but I don't immediately realise it has been disallowed for offside." V19: "Improve the presentation of
// substitutions on mobile where practical, so the player coming off and the substitute entering the pitch are clearly
// identifiable without unnecessary wide zoom-outs." The plan (MATCHDAY-STAGE-Q-PLAN.md, section 7): "Offsides in open play keep
// the man and the ball unless the offside is a highlight in its own right (then the flag)".
//
// The camera is driven as the game drives it (the scale asked on every frame, then the camera's update), at the five stage
// sizes of test-camera.js, over the highlights of matches with the substitution rules on (they have substitutions, and
// offsides and disallowed goals as any match has).
//
//   A. A goal disallowed for offside (every stage)
//      1. every one has its cut: it begins a quarter of a second after the ball is in the net and lasts 2.6 match seconds
//      2. through it the linesman and the top of his raised flag are in the picture, and his flag is up the whole time
//      3. the picture cuts to him and cuts back: one cut in, one cut out, at the close scale, never wider
//   B. A substitution (phones only)
//      4. on a phone each has two cuts: the man going off as he leaves, then the substitute coming on
//      5. through each the man it is for is in the picture, at the close scale: no wide zoom-out
//      6. on a desktop stage and on a phone turned on its side... a phone on its side is a phone (under 320 high): it takes
//         them; a desktop takes none and frames the two men as it always did
//      6a. the man going off is drawn through his cut and until he is off the pitch: he is never taken out of the picture
//          while still on it, and he is off before play goes on (but for a change in the last seconds of a half, when the
//          whistle comes first)
//      6b. the substitute is drawn waiting at the touchline before the change and through his cut
//      6c. drawn by the game's own renderer on a phone stage: the man the cut is to is among the figures drawn in every
//          frame of it, and the name shown is his
//   C. An offside in a highlight (phones only, and only when the linesman is out of the picture)
//      7. taken on a phone when he is not in the picture as it begins, never when he is, never on a desktop
//      7a. the decision itself, on every offside of the sample (the highlights of one sample seldom hold both cases): with the
//          picture put on the linesman a phone does not take the cut; with it put well away from him, it does
//      8. when it is taken, he and his flag are in the picture and the flag is up
//   D. Nothing but the camera
//      9. no player on the pitch, no ball and not the referee is moved by a cut: the scene is the same scene with Q-b4 on
//         and off but for the linesman, whose flag stays up until the cut to it is over, and who stands still while it is up,
//         as he always has, and for a man who has been taken off, who is off the pitch as far as the football goes and now
//         leaves at the pace that has him off it before play goes on
//     10. the clock, the score and the scene's own cuts are untouched
//     11. never in a fast-forward
//     12. every cut in and every cut back is got ready for ahead of time (MD.lookAhead), as a cut after a goal is
//   E. The switch
//     13. with Q-b4 off the scene offers no cut and the camera takes none
//     14. with Q-b4 off the game is the Q-b3 build exactly: every event, the scene every quarter second, the programme, every
//         commentary line, and the officials, the camera's frame and who is off the pitch (tools/qb2-fingerprint.js against
//         tools/reference/qb3-programme-fingerprint.json, which was made by that tool on the committed Q-b3 code, 5bab9b8)
//         A change to this check, justified here (the closeout of Q-b3 and Q-b4, 14 December 2026): John made 2.0 the game's
//         pace in place of 1.7. The reference was made when the game began at 1.7, and its programme part holds the pace and
//         the time a match takes to watch, so the comparison is now made at that pace (--pace 1.7). What is compared, and
//         that it must be the same in every part, is unchanged.
const path = require('path'), ROOT = __dirname;
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback', 'sprites', 'renderers/canvas2d', 'renderers/pixelart', 'renderers/wireframe', 'renderers/iso-projection', 'iso-sprites', 'iso-assets', 'renderers/iso-pitch', 'renderers/iso-stadium', 'renderers/iso-camera', 'renderers/iso-actors', 'renderers/isometric']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
const MD = globalThis.Matchday, EV = MD.EVENT, CAM = MD.iso.camera, PR = MD.iso.projection;
let passes = 0, fails = 0; const ok = (c, m) => { if (c) passes++; else fails++; console.log((c? 'ok   ' : 'FAIL ') + m); };
const VIEWS = [
  { name: 'phone 360x640', w: 336, h: 396, closeP: 16, wideP: 12, phone: true },
  { name: 'phone 390x664', w: 366, h: 411, closeP: 16, wideP: 12, phone: true },
  { name: 'landscape 844x390', w: 820, h: 203, closeP: 24, wideP: 16, phone: true },
  { name: 'desktop 1366x768', w: 904, h: 619, closeP: 24, wideP: 16, phone: false },
  { name: 'desktop 1920x1080', w: 1164, h: 756, closeP: 24, wideP: 16, phone: false },
];
const visible = (pt, cam, w, h) => { const m = PR.toMetres(pt.x, pt.y); const s = PR.project(m.X, m.Y, pt.z || 0, cam); return s.sx >= 0 && s.sx <= w && s.sy >= 0 && s.sy <= h; };

// the sample: matches with the rules on that have a goal disallowed for offside or a substitution in play
function sample(want){
  const out = [], st0 = E.CFG.SUBS.on; E.CFG.SUBS.on = true; const st = E.newGame({ seed: 7171, userClub: 3 }); let ng = 0, subs = 0, offs = 0;
  for (let w = 0; w < 14 && (ng < want.ng || subs < want.subs); w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
    for (const m of res){ if (ng >= want.ng && subs >= want.subs) break; let p; try { p = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); } catch (e){ continue; }
      const n = p.events.filter(e => e.type === EV.NO_GOAL && e.intoNet && e.reason !== 'foul' && e.flagAt !== null && e.flagAt !== undefined).length, s = p.events.filter(e => e.type === EV.SUBSTITUTION && e.why !== 'half-time').length;
      if ((n && ng < want.ng) || (s && subs < want.subs && !n)){ out.push(p); ng += n; subs += s; offs += p.events.filter(e => e.type === EV.OFFSIDE).length; } } }
  E.CFG.SUBS.on = st0; return { list: out, ng, subs, offs }; }

const S = sample({ ng: 6, subs: 24 });
console.log(`(${S.list.length} matches with substitution rules on: ${S.ng} goals disallowed for offside, ${S.subs} substitutions in play, ${S.offs} offsides)`);
const T = {}; const tot = k => VIEWS.reduce((a, v) => a + (T[v.name][k] || 0), 0);
const scenes = S.list.map(p => ({ p, scene: MD.createScene(p), map: MD.createPlayback(p, { replays: true }).timeMap() }));
for (const v of VIEWS){
  const t = T[v.name] = { flag: 0, flagTaken: 0, flagFrames: 0, flagIn: 0, flagUp: 0, flagCutIn: 0, flagCutOut: 0, flagWide: 0, flagLen: [], off: 0, on: 0, subFrames: 0, subIn: 0, subWide: 0, subTaken: 0, subOffered: 0, offsideOffered: 0, offsideTaken: 0, offsideWrong: 0, offsideFrames: 0, offsideIn: 0, offsideUp: 0, ff: 0, ffTaken: 0 };
  for (const { p, scene, map } of scenes){
    for (const seg of map.segs){ if (seg.so) continue;
      // (a fast-forward is long and has nothing to check but that no cut is taken in it: only the moments a cut is offered are looked at)
      if (seg.ff){ const state = { anim: {}, noShots: true }; let first = true;
        for (const sh of scene.shots){ if (sh.to < seg.a || sh.from > seg.b) continue;
          for (let tt = Math.max(seg.a, sh.from - 0.3); tt <= Math.min(seg.b, sh.to + 0.3); tt += 0.1){ const s = scene.getSceneAt(tt); const P = CAM.chooseP(state, s, null, v.w, v.h, v.closeP, v.wideP, first); CAM.update(state, s, v.w, v.h, 'follow', 0.1, first, P); first = false; if (s.frame && s.frame.shot){ t.ff++; if (state.shot) t.ffTaken++; } } }
        continue; }
      const state = { anim: {} }; let first = true, prev = null, entered = null, startIn = false;
      for (let tt = seg.a; tt <= seg.b; tt += 1/30){
        const s = scene.getSceneAt(tt); state.noShots = !!seg.ff;
        const offered = s.frame && s.frame.shot? s.frame.shot : null;
        // (where the picture is before the camera decides: is the cut's subject already in it?)
        if (offered && offered.ifOut && (!prev || prev !== offered.id) && state.cx !== undefined && state.lastP){ const m = PR.toMetres(offered.points[0].x, offered.points[0].y), q = PR.project(m.X, m.Y, offered.points[0].z || 0, { P: state.lastP, ox: 0, oy: 0 }); startIn = Math.abs(q.sx - state.cx) <= v.w/2 - v.w*CAM.MARGIN.soft[0] && Math.abs(q.sy - state.cy) <= v.h/2 - v.h*CAM.MARGIN.soft[1]; }
        const P = CAM.chooseP(state, s, seg.ff? null : { a: seg.a, b: seg.b }, v.w, v.h, v.closeP, v.wideP, first);
        const cam = CAM.update(state, s, v.w, v.h, 'follow', 1/30, first, P); first = false;
        const taken = state.shot || null;
        if (offered && prev !== offered.id){   // a cut is offered from this frame
          entered = { id: offered.id, kind: offered.kind, taken: !!taken, cutIn: !!(state.snapped && state.cutKind === 'shot') || !taken, from: tt };
          if (offered.kind === 'flag'){ t.flag++; if (taken) t.flagTaken++; if (state.snapped && state.cutKind === 'shot') t.flagCutIn++; }
          else if (offered.kind === 'off' || offered.kind === 'on'){ t.subOffered++; if (taken){ t.subTaken++; t[offered.kind]++; } }
          else if (offered.kind === 'offside'){ t.offsideOffered++; if (taken) t.offsideTaken++; if (v.phone? (taken === startIn) : !!taken) t.offsideWrong++; } }
        if (!offered && prev && entered && entered.kind === 'flag'){ if (state.snapped && state.cutKind === 'shot') t.flagCutOut++; t.flagLen.push(tt - entered.from); }
        if (offered && taken){ const line = offered.kind === 'flag' || offered.kind === 'offside'? s.lines[offered.points[0].y < 0.5? 0 : 1] : null;
          const inView = offered.points.every(q => visible(q, cam, v.w, v.h));
          if (offered.kind === 'flag'){ t.flagFrames++; if (inView) t.flagIn++; if (line && line.flag === 'up') t.flagUp++; if (P !== v.closeP) t.flagWide++; }
          else if (offered.kind === 'offside'){ t.offsideFrames++; if (inView) t.offsideIn++; if (line && line.flag === 'up') t.offsideUp++; }
          else { t.subFrames++; if (inView) t.subIn++; if (P !== v.closeP) t.subWide++; } }
        prev = offered? offered.id : null;
      } } }
  console.log(`   ${v.name}: disallowed goals ${t.flagTaken} of ${t.flag} cut to (in the picture ${t.flagIn} of ${t.flagFrames} frames, flag up ${t.flagUp}); substitution cuts taken ${t.subTaken} of ${t.subOffered} (in the picture ${t.subIn} of ${t.subFrames}); offside cuts taken ${t.offsideTaken} of ${t.offsideOffered} (in the picture ${t.offsideIn} of ${t.offsideFrames})`);
}

console.log('A. a goal disallowed for offside');
{ const all = scenes.reduce((a, x) => a + x.scene.shots.filter(s => s.kind === 'flag').length, 0), ev = scenes.reduce((a, x) => a + x.p.events.filter(e => e.type === EV.NO_GOAL && e.intoNet && e.reason !== 'foul' && e.flagAt !== null && e.flagAt !== undefined).length, 0);
  let timed = 0; for (const { p, scene } of scenes) for (const s of scene.shots.filter(s => s.kind === 'flag')){ const e = p.events.find(x => x.id === s.eventId); if (e && Math.abs(s.from - (e.intoNet + 0.25)) < 1e-6 && Math.abs((s.to - s.from) - 2.6) < 1e-6) timed++; }
  ok(ev >= 5 && all === ev && timed === all && VIEWS.every(v => T[v.name].flag === ev && T[v.name].flagTaken === ev), `1. every goal disallowed for offside has its cut on every stage (${all} of ${ev}; ${tot('flagTaken')} taken of ${tot('flag')} over the five stages), from a quarter of a second after the ball is in the net, for 2.6 match seconds (${timed} of ${all})`);
  ok(tot('flagFrames') > 1000 && tot('flagIn') === tot('flagFrames') && tot('flagUp') === tot('flagFrames'), `2. through it the linesman and the top of his flag are in the picture (${tot('flagIn')} of ${tot('flagFrames')} frames) and his flag is up (${tot('flagUp')})`);
  ok(tot('flagCutIn') === tot('flag') && tot('flagCutOut') === tot('flag') && tot('flagWide') === 0, `3. the picture cuts to him (${tot('flagCutIn')} of ${tot('flag')}) and cuts back (${tot('flagCutOut')}), at the close scale (${tot('flagWide')} frames at another)`);
}
console.log('B. a substitution');
{ const phones = VIEWS.filter(v => v.phone), desks = VIEWS.filter(v => !v.phone), sum = (vs, k) => vs.reduce((a, v) => a + T[v.name][k], 0);
  const offered = T[VIEWS[0].name].subOffered;
  ok(offered >= 30 && phones.every(v => T[v.name].subTaken === T[v.name].subOffered && T[v.name].off === T[v.name].on && T[v.name].off > 0), `4. on a phone every substitution in a highlight has its two cuts, the man going off and then the substitute (${sum(phones, 'off')} and ${sum(phones, 'on')} over three phone stages)`);
  ok(sum(phones, 'subFrames') > 3000 && sum(phones, 'subIn') === sum(phones, 'subFrames') && sum(phones, 'subWide') === 0, `5. through each the man it is for is in the picture (${sum(phones, 'subIn')} of ${sum(phones, 'subFrames')} frames), at the close scale (${sum(phones, 'subWide')} frames wider)`);
  ok(sum(desks, 'subTaken') === 0 && sum(desks, 'subOffered') > 0, `6. a desktop stage takes none (${sum(desks, 'subTaken')} of ${sum(desks, 'subOffered')} offered)`);
  // (the men themselves: until Q-b4 a man taken off was not drawn from the moment of the change, and a cut to him showed grass)
  let changes = 0, cutOff = 0, vanished = 0, late = 0, lateList = [], atHalfEnd = 0, waitFrames = 0, waitDrawn = 0, onFrames = 0, onDrawn = 0, offFrames = 0, offDrawn = 0;
  const drawn = q => !!q && (!q.sentOff || !!q.offShown), onPitch = q => q.x > 0 && q.x < 1 && q.y > 0 && q.y < 1;
  // (the end of the half a man goes off in: its whistle or the next kick-off, or the end of the match's own timeline. With the
  // rules on, a stoppage that begins in the last seconds of a half runs past its end, and the timeline then has no whistle
  // for that half: found here, there before Q-b4, and recorded as Q29 in STAGE-Q-BACKLOG.md, not changed)
  for (const { p, scene } of scenes){ const ends = p.events.filter(e => e.type === EV.HALF_TIME || e.type === EV.FULL_TIME || e.type === EV.ET_HALF || e.type === EV.ET_END || e.type === EV.SECOND_HALF || e.type === EV.ET_START).map(e => e.matchSecond).concat([scene.duration]).sort((a, b) => a - b);
    for (const e of p.events){ if (e.type !== EV.SUBSTITUTION || e.why === 'half-time') continue; changes++;
      const stop = p.events.find(x => x.type === EV.STOPPAGE && x.until !== undefined && x.matchSecond <= e.matchSecond && x.until >= e.matchSecond), goesOn = Math.max(e.until || 0, stop? stop.until : 0), end = ends.find(x => x >= e.matchSecond);
      const man = t => scene.getSceneAt(t).players.find(q => q.id === e.playerId), sub = t => scene.getSceneAt(t).players.find(q => q.id === e.onId);
      let gone = false, wasOn = true;
      for (let t = e.matchSecond; t <= e.matchSecond + 40 && (end === undefined || t <= end); t += 0.25){ const q = man(t), d = drawn(q);
        if (!d && !gone){ gone = true; if (wasOn) vanished++; }
        if (d && onPitch(q) && t >= goesOn && wasOn !== 'late'){ wasOn = 'late'; if (end !== undefined && goesOn >= end) atHalfEnd++; else { late++; lateList.push(`${p.matchId || ''} ${e.matchSecond}`); } }
        if (wasOn !== 'late') wasOn = onPitch(q); }
      const sh = scene.shots.filter(x => x.eventId === e.id); if (sh.length) cutOff++;
      for (const x of sh) for (let t = x.from; t < x.to; t += 0.1){ const q = x.kind === 'off'? man(t) : sub(t); if (x.kind === 'off'){ offFrames++; if (drawn(q)) offDrawn++; } else { onFrames++; if (drawn(q)) onDrawn++; } }
      for (let t = e.matchSecond - 2.4; t < e.matchSecond + 2; t += 0.1){ waitFrames++; if (drawn(sub(t))) waitDrawn++; } } }
  ok(changes >= 20 && offFrames > 500 && offDrawn === offFrames && vanished === 0 && late === 0, `6a. the man going off is drawn through his cut (${offDrawn} of ${offFrames} moments) and until he is off the pitch (${vanished} of ${changes} taken out of the picture while still on it); none is still on the pitch when play goes on (${late}${lateList.length? ': ' + lateList.join(', ') : ''}; ${atHalfEnd} went off in the last seconds of a half, when the whistle comes first)`);
  ok(waitDrawn === waitFrames && onFrames > 500 && onDrawn === onFrames, `6b. the substitute is drawn waiting at the touchline before he comes on (${waitDrawn} of ${waitFrames} moments) and through his cut (${onDrawn} of ${onFrames})`);
  // (and as the game's own renderer draws it on a phone stage, with the generated figures: the cut's man is one of the figures drawn, and the name shown is his)
  const def = MD.renderers.isometric, { createCanvas } = require('@napi-rs/canvas'); MD.sprites.setCanvasFactory(createCanvas); MD.isoSprites.setCanvasFactory(createCanvas); MD.isoAssets.setCanvasFactory(createCanvas); MD.isoAssets.setStyle('zz');
  let cuts = 0, frames = 0, figure = 0, named = 0, nameFrames = 0, flagFrames = 0, flagNamed = 0; const v = VIEWS[1];
  for (const { p, scene, map } of scenes){ if (cuts >= 12) break;
    for (const x of scene.shots){ if (cuts >= 12) break; const seg = map.segs.find(g => !g.ff && !g.so && x.from >= g.a && x.to <= g.b); if (!seg || (x.kind !== 'off' && x.kind !== 'on' && x.kind !== 'flag')) continue; if (x.kind !== 'flag') cuts++;
      const cv = createCanvas(v.w, v.h), ctx = cv.getContext('2d'), world = def.buildWorld(createCanvas, v.closeP, p.seed), state = { anim: {}, cx: undefined }; let k = 0;
      for (let t = Math.max(seg.a, x.from - 1); t < x.to; t += 1/30, k++){ const s = scene.getSceneAt(t), P = CAM.chooseP(state, s, { a: seg.a, b: seg.b }, v.w, v.h, v.closeP, v.wideP, k === 0);
        const f = def.drawFrame(ctx, v.w, v.h, s, { teams: p.teams, seed: p.seed, world, state, dtReal: 1/30, nowMs: 100000 + k*1000/30, cameraMode: 'follow', followP: P, snap: k === 0 });
        if (t < x.from + 0.05 || state.shot !== x.id) continue;
        if (x.kind === 'flag'){ flagFrames++; if (f.name) flagNamed++; continue; }
        frames++; const it = f.items.find(q => q.kind === 'player' && q.pl.id === x.who); if (it && it.sx >= 0 && it.sx <= v.w && it.sy >= 0 && it.sy <= v.h) figure++;
        if (t > x.from + 0.5){ nameFrames++; if (f.name && f.name.id === x.who) named++; } } } }
  ok(cuts >= 10 && frames > 1000 && figure === frames && named >= nameFrames*0.98 && flagNamed === 0, `6c. drawn by the game's renderer on a phone stage, the man the cut is to is one of the figures in the picture (${figure} of ${frames} frames of ${cuts} cuts) and the name shown is his (${named} of ${nameFrames} frames from half a second into the cut); in a cut to the linesman no name is shown (${flagNamed} of ${flagFrames} frames)`);
}
console.log('C. an offside in a highlight');
{ const phones = VIEWS.filter(v => v.phone), desks = VIEWS.filter(v => !v.phone), sum = (vs, k) => vs.reduce((a, v) => a + T[v.name][k], 0);
  ok(sum(phones, 'offsideOffered') > 0 && tot('offsideWrong') === 0 && sum(desks, 'offsideTaken') === 0, `7. in the highlights: taken on a phone when the linesman is out of the picture as it begins and not when he is in it (${sum(phones, 'offsideTaken')} of ${sum(phones, 'offsideOffered')} taken; ${tot('offsideWrong')} decided the wrong way), never on a desktop (${sum(desks, 'offsideTaken')} of ${sum(desks, 'offsideOffered')})`);
  // (7a: the camera is asked directly, with a picture placed for the purpose)
  let asked = 0, declined = 0, took = 0;
  for (const { scene } of scenes) for (const sh of scene.shots.filter(x => x.kind === 'offside')) for (const v of phones){ const s = scene.getSceneAt(sh.from + 0.05), fr = s.frame && s.frame.shot; if (!fr) continue; asked++;
      const m = PR.toMetres(fr.points[0].x, fr.points[0].y), q = PR.project(m.X, m.Y, fr.points[0].z || 0, { P: v.closeP, ox: 0, oy: 0 });
      if (CAM.shotOf({ anim: {}, cx: q.sx, cy: q.sy, lastP: v.closeP, w: v.w, h: v.h }, s, v.w, v.h) === null) declined++;
      if (CAM.shotOf({ anim: {}, cx: q.sx + 2*v.w, cy: q.sy, lastP: v.closeP, w: v.w, h: v.h }, s, v.w, v.h)) took++; }
  ok(asked >= 100 && declined === asked && took === asked, `7a. asked directly on every offside of the sample: with the picture on the linesman a phone does not take the cut (${declined} of ${asked}); with it well away from him, it does (${took} of ${asked})`);
  ok(sum(phones, 'offsideIn') === sum(phones, 'offsideFrames') && sum(phones, 'offsideUp') === sum(phones, 'offsideFrames'), `8. when it is taken he and his flag are in the picture (${sum(phones, 'offsideIn')} of ${sum(phones, 'offsideFrames')} frames) and the flag is up (${sum(phones, 'offsideUp')})`);
}
console.log('D. nothing but the camera');
{ let frames = 0, moved = 0, flagOnly = 0, other = 0, clocks = 0, cutsSame = 0, n = 0, offMen = 0, offDiffer = 0;
  // (Q-b4 also has a man a pass is for time his run to be onside as it is played, V12, which does move players and has its own
  // suite, test-onside.js. Here it is switched off on both sides, so that what is compared is the cuts and nothing else)
  for (const { p } of scenes.slice(0, 8)){ MD.STYLE.qb4Onside = false; const scene = MD.createScene(p); MD.STYLE.qb4 = false; const off = MD.createScene(p); MD.STYLE.qb4 = undefined; MD.STYLE.qb4Onside = undefined; n++;
    if (JSON.stringify(off.cutTimes) === JSON.stringify(scene.cutTimes)) cutsSame++;
    const times = []; for (const s of scene.shots) for (let t = s.from - 1; t <= s.to + 3.5; t += 0.25) times.push(t); for (let t = 5; t < scene.duration; t += 61) times.push(t); for (const e of p.events) if (e.type === EV.SUBSTITUTION && e.why !== 'half-time') for (let t = e.matchSecond - 1; t <= e.matchSecond + 24; t += 0.5) times.push(t);
    for (const t of times){ const a = scene.getSceneAt(t), b = off.getSceneAt(t); frames++;
      // (a man off the pitch, in either build, is left out: under Q-b4 a man taken off leaves at another pace. Everyone else must be the same man in the same place)
      const onA = a.players.filter((q, i) => !q.sentOff && !b.players[i].sentOff), onB = b.players.filter((q, i) => !q.sentOff && !a.players[i].sentOff); offMen += a.players.filter((q, i) => q.sentOff && (q.x !== b.players[i].x || q.y !== b.players[i].y)).length;
      if (a.players.some((q, i) => q.sentOff !== b.players[i].sentOff)) offDiffer++;
      if (JSON.stringify([onA.map(q => [q.id, q.x, q.y, q.action, q.hasBall]), a.ball, a.ref]) !== JSON.stringify([onB.map(q => [q.id, q.x, q.y, q.action, q.hasBall]), b.ball, b.ref])) moved++;
      if (JSON.stringify([a.clock, a.score, a.lastCut, a.phase]) !== JSON.stringify([b.clock, b.score, b.lastCut, b.phase])) clocks++;
      if (JSON.stringify(a.lines) !== JSON.stringify(b.lines)){ const same = a.lines.every((L, j) => L.x === b.lines[j].x && L.y === b.lines[j].y); if (same) flagOnly++; else other++; } } }
  // (the linesman stands still while his flag is up, as he always has, so with the flag up until the cut is over he stands there a
  // little longer and then catches play up: his are the only differences, and they begin with a cut)
  ok(frames > 800 && moved === 0 && offDiffer === 0 && flagOnly + other > 0, `9. no player on the pitch, no ball and not the referee is moved (${moved} of ${frames} moments differ; who is off the pitch differs in ${offDiffer}); the linesman holds his flag up until the cut is over (${flagOnly} moments) and stands while he does (${other} in which he is then elsewhere along his line); a man taken off, off the pitch as far as the football goes, leaves at another pace (${offMen} moments of a man off the pitch somewhere else)`);
  ok(clocks === 0 && cutsSame === n, `10. the clock, the score and the scene's own cuts are untouched (${clocks} moments differ; the scene's cuts the same in ${cutsSame} of ${n} matches)`);
  ok(tot('ff') > 0 && tot('ffTaken') === 0, `11. never in a fast-forward (${tot('ffTaken')} of ${tot('ff')} frames in which one was offered)`);
  // (the look-ahead: every cut in and every cut back is a target before it comes)
  let bounds = 0, ready = 0;
  for (const { p, scene, map } of scenes.slice(0, 8)){ const goalTimes = p.events.filter(e => e.type === EV.GOAL).map(e => e.matchSecond), look = MD.lookAhead(scene, goalTimes, () => map.segs);
    for (const s of scene.shots){ const seg = map.segs.find(g => !g.ff && s.from >= g.a && s.to <= g.b); if (!seg) continue;
      for (const x of [s.from, s.to]){ if (x - seg.a < 0.6) continue; bounds++; let got = false; for (let t = x - 3; t < x - 0.2; t += 0.1){ const la = look(t, { segA: seg.a, segB: seg.b, segFF: false }); if (la.target !== undefined && Math.abs(la.target - (x + 0.02)) < 1e-6){ got = true; break; } } if (got) ready++; } } }
  ok(bounds > 20 && ready === bounds, `12. every cut in and every cut back is got ready for ahead of time (${ready} of ${bounds})`);
}
console.log('E. the switch');
{ MD.STYLE.qb4 = false; let shots = 0, offered = 0, taken = 0;
  for (const { p, map } of scenes.slice(0, 6)){ const scene = MD.createScene(p); shots += scene.shots.length; const v = VIEWS[0];
    for (const seg of map.segs){ if (seg.ff || seg.so) continue; const state = { anim: {} }; let first = true;
      for (let tt = seg.a; tt <= seg.b; tt += 0.2){ const s = scene.getSceneAt(tt); if (s.frame && s.frame.shot) offered++; const P = CAM.chooseP(state, s, { a: seg.a, b: seg.b }, v.w, v.h, v.closeP, v.wideP, first); CAM.update(state, s, v.w, v.h, 'follow', 0.2, first, P); first = false; if (state.shot) taken++; } } }
  MD.STYLE.qb4 = undefined;
  ok(shots === 0 && offered === 0 && taken === 0, `13. with Q-b4 off the scene offers no cut (${shots}) and the camera takes none (${taken})`);
  let fp = ''; try { fp = require('child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools/qb2-fingerprint.js'), '--pace', '1.7', '--no-qb4', '--compare', path.join(ROOT, 'tools/reference/qb3-programme-fingerprint.json')], { encoding: 'utf8', timeout: 600000 }); } catch (e){ fp = String((e.stdout || '') + (e.message || '')); }
  ok(/^the same: 12 matches/.test(fp.trim()) && /officials/.test(fp), `14. with Q-b4 off the game is the Q-b3 build exactly, at the pace that build played at, 1.7 (${fp.trim().slice(0, 240)})`);
}
console.log(`\n${passes} passed, ${fails} failed`); process.exit(fails? 1 : 0);
