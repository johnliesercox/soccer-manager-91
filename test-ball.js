// Milestone 4, stage C2a (John, 6 December 2026): the ball and the first touch. Passes along the ground losing pace, long
// balls landing and bouncing and skidding on, a dropping ball controlled on the chest or the thigh, a pass deflected off a
// leg, the three ball contacts left over from C1, and the review of football actions.
//
//   node test-ball.js
//
// What it holds:
//   1. Presentation only: every official moment where it was, the same scorers, and with STYLE.c2 false the pictures exactly
//      those of the close of C1 (commit 4cc3eca), event by event and every player every five seconds
//      (tools/reference/c2-off-fingerprint.json).
//   2. The ball: a ground pass leaves and arrives where and when the record says, and arrives slower than it left; a long
//      ball lands short of the man it is for, hops no higher than its time off the ground allows, and runs on slower.
//   3. The first touch: chest and thigh control a few times a match, met at chest and thigh height, the ball on the ground
//      before he plays it; a deflection off a leg about one interception in eight, the man going with it.
//   4. Contacts: the new contacts within their own tolerances, and the classes kept from before within theirs.
//   5. The pictures and the review: the chest and the thigh in the Blender library; the painted style's stand-in; the
//      review of actions in a development build only, in a copy of the game.
'use strict';
const path = require('path'), fs = require('fs'), cp = require('child_process');
const { matches } = require('./tools/movement-audit.js');
const MD = globalThis.Matchday, EV = MD.EVENT, E = globalThis.Engine;
let passes = 0, fails = 0;
const ok = (c, m) => { if (c){ passes++; console.log('  ok   ' + m); } else { fails++; console.log('  FAIL ' + m); } };
const PX = 105, PY = 68, dm = (a, b) => Math.hypot((a.x - b.x)*PX, (a.y - b.y)*PY);

console.log('1. presentation only');
{ const st = E.newGame({ seed: 1991, userClub: 3 }); const res = E.advanceWeek(st); let same = 0, n = 0, goals = 0;
  // (Stage D, D-a, a justified change: with stage C2 off, Stage D, built on it, is off too, so its offsides and goals disallowed are left out of the comparison)
  const off = e => (e.provenance==='official' && e.type!==EV.OFFSIDE && e.type!==EV.NO_GOAL)? [e.type, e.matchSecond, e.playerId||null].join('|') : null;
  MD.STYLE.db = false;   // (Stage D, D-b, a justified change: D-b moves a card within its own minute to make room for a consultation or a confrontation before it, and a kick-off after a goal the defenders protest; this compares the earlier stage's own changes, so D-b is off on both sides, as D-a is left out above)
  for (const m of res.slice(0, 8)){ n++; const on = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c2 = false; const was = MD.withTimeline(MD.capture(st, m, st.lastWeekInfo)); MD.STYLE.c2 = true;
    if (JSON.stringify(on.events.map(off).filter(Boolean))===JSON.stringify(was.events.map(off).filter(Boolean))) same++;
    if (JSON.stringify(on.events.filter(e => e.type==='GOAL').map(e => [e.matchSecond, e.playerId]))===JSON.stringify(was.events.filter(e => e.type==='GOAL').map(e => [e.matchSecond, e.playerId]))) goals++; }
  MD.STYLE.db = true;
  ok(same===n, `every official moment is where it was (${same} of ${n} matches)`);
  ok(goals===n, `every goal at the same second by the same scorer (${goals} of ${n})`);
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/c2-off-fingerprint.json'), 'utf8'));
  const now = JSON.parse(cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/c1-off-fingerprint.js'), __dirname, 'c2off'], { encoding: 'utf8', maxBuffer: 1 << 24 }));
  ok(JSON.stringify(now)===JSON.stringify(ref), `with stage C2 switched off, the pictures are those of the close of C1: ${ref.length} matches, their events and every player every five seconds`);
}

const pres = matches(1991, 6);
const scenes = pres.map(p => MD.createScene(p));
const speedAt = (sc, t) => { const a = sc.getSceneAt(t - 0.05).ball, b = sc.getSceneAt(t + 0.05).ball; return dm(a, b)/0.1; };

console.log('2. the ball');
{ let g = 0, gSlower = 0, gOnTime = 0, b = 0, bLands = 0, bHops = 0, bTooHigh = 0, bSlower = 0;
  for (const sc of scenes){ const K = sc.keyframes;
    for (let i = 0; i < K.length - 1; i++){ const k0 = K[i], k1 = K[i+1]; if (k0.kind!=='launch' || !k0.c2 || k1.eventId!==k0.eventId) continue; const T = k1.t - k0.t; if (T < 0.6) continue;
      const at = u => sc.getSceneAt(k0.t + T*u).ball;
      if (k0.c2.m==='g'){ g++; if (speedAt(sc, k0.t + 0.8*T) < 0.8*speedAt(sc, k0.t + 0.2*T)) gSlower++; const a0 = at(0.001), a1 = at(0.999); if (dm(a0, k0) < 0.2 && dm(a1, k1) < 0.2) gOnTime++; }
      else if (k0.c2.m==='b' && g < 1e9){ b++; const a = k0.c2.a, ua = 0.55*a/(1 - 0.45*a), Tg = T*(1 - ua);
        if ((at(ua).z||0)*3 < 0.05 && (at(ua*0.5).z||0)*3 > 0.3) bLands++;
        const h1 = (at(ua + (1 - ua)*0.225).z||0)*3, limit = 9.8*Math.pow(0.45*Tg, 2)/8 + 0.02; if (h1 > 0.02) bHops++; if (h1 > limit) bTooHigh++;
        if (speedAt(sc, k0.t + T*(ua + (1 - ua)*0.8)) < speedAt(sc, k0.t + T*ua*0.5)) bSlower++; } } }
  ok(g > 200 && gSlower/g > 0.95 && gOnTime===g, `a pass along the ground leaves and arrives where and when it did (${gOnTime} of ${g}) and arrives slower than it left (${gSlower} of ${g})`);
  ok(b > 100 && bLands/b > 0.95 && bHops/b > 0.6 && bTooHigh===0, `a long ball comes down short of its man (${bLands} of ${b}), hops (${bHops}), never higher than its time off the ground allows (${bTooHigh} too high)`);
  ok(bSlower/b > 0.95, `and runs on slower than it flew (${bSlower} of ${b})`);
}

console.log('3. the first touch');
{ const n = scenes.length, c = { chest: 0, thigh: 0, deflect: 0, bounce: 0 }; let atHeight = 0, onGround = 0, tc = 0, inter = 0, followed = 0;
  for (let i = 0; i < n; i++){ const sc = scenes[i], p = pres[i]; inter += p.events.filter(e => e.type===EV.INTERCEPTION).length;
    for (const x of sc.controls){ c[x.kind]++;
      if (x.kind==='chest' || x.kind==='thigh'){ tc++; const z = (sc.getSceneAt(x.t).ball.z||0)*3; if (x.kind==='chest'? z > 1.1 && z < 1.5 : z > 0.75 && z < 1.15) atHeight++;
        const k = sc.keyframes.find(q => q.kind==='arrive' && Math.abs(q.t - x.t) < 1e-6 && q.carrier===x.playerId), nk = k && sc.keyframes[sc.keyframes.indexOf(k) + 1];
        if (nk && (sc.getSceneAt(nk.t - 0.05).ball.z||0)*3 < 0.15) onGround++; }
      if (x.kind==='deflect'){ const s = sc.getSceneAt(x.t + 1.4), pl = s.players.find(q => q.id===x.playerId); if (pl && dm(pl, s.ball) < 1.5) followed++; } } }
  const per = k => c[k]/n;
  ok(per('chest') >= 1 && per('chest') <= 8 && per('thigh') >= 1 && per('thigh') <= 8, `a few a match brought down on the chest (${per('chest').toFixed(1)}) or the thigh (${per('thigh').toFixed(1)})`);
  ok(tc > 0 && atHeight===tc, `met at chest or thigh height (${atHeight} of ${tc})`);
  ok(tc > 0 && onGround/tc > 0.95, `and on the ground before he plays it (${onGround} of ${tc})`);
  ok(c.deflect > 0.05*inter && c.deflect < 0.2*inter, `a pass deflected off a leg in ${c.deflect} of ${inter} interceptions`);
  ok(c.deflect > 0 && followed/c.deflect > 0.9, `and the man goes with it (${followed} of ${c.deflect} with it 1.4 s later)`);
}

console.log('4. contacts');
{ const out = cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/ball-audit.js'), '--matches', '12', '--style', 'painted', '--json', path.join(require('os').tmpdir(), 'sm91-ball-' + process.pid + '.json')], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const j = JSON.parse(fs.readFileSync(path.join(require('os').tmpdir(), 'sm91-ball-' + process.pid + '.json'), 'utf8'));
  // stage C2b: the Blender pictures as well (the game's default): C2a measured the painted pictures' rules only, under which the chest
  // looked right while the Blender chest picture met the ball 0.49 m off
  cp.execFileSync(process.execPath, [path.join(__dirname, 'tools/ball-audit.js'), '--matches', '12', '--style', 'D', '--json', path.join(require('os').tmpdir(), 'sm91-ballD-' + process.pid + '.json')], { encoding: 'utf8', maxBuffer: 1 << 24 });
  j.rows = j.rows.concat(JSON.parse(fs.readFileSync(path.join(require('os').tmpdir(), 'sm91-ballD-' + process.pid + '.json'), 'utf8')).rows);
  const lim = { kick: 0.6, header: 0.55, volley: 0.6, catch: 0.6, parry: 0.75, block: 0.8, chest: 0.45, thigh: 0.45, deflect: 0.6, throw: 0.5 };
  const over = j.rows.filter(r => r.dist > lim[r.cls]); const by = {}; for (const r of j.rows) by[r.cls] = (by[r.cls] || 0) + 1;
  ok(by.chest > 0 && by.thigh > 0 && by.deflect > 0, `the new contacts are measured: ${JSON.stringify({ chest: by.chest, thigh: by.thigh, deflect: by.deflect })}`);
  ok(over.length===0, `every contact within its tolerance, the earlier classes' tolerances unchanged (${over.length} over: ${over.slice(0, 4).map(r => r.cls + ' ' + r.matchId + ' ' + r.t + ' ' + r.dist).join('; ')})`);
  fs.unlinkSync(path.join(require('os').tmpdir(), 'sm91-ball-' + process.pid + '.json')); void out;
}

console.log('5. the pictures and the review');
{ require('./src/matchday/sprites.js'); require('./src/matchday/renderers/iso-projection.js'); require('./src/matchday/iso-sprites.js'); require('./src/matchday/iso-moves.js');
  const lib = JSON.parse(fs.readFileSync(path.join(__dirname, 'assets/matchday/isometric/D/blender-24.json'), 'utf8'));
  const has = p => JSON.stringify(lib).includes('"' + p + '"');
  ok(has('chest') && has('thigh'), 'the chest and the thigh are in the Blender library');
  ok(MD.isoMoves && MD.isoMoves.C2 && MD.isoMoves.C2.chest===2 && MD.isoMoves.C2.thigh===2 && lib.poses.chest===2 && lib.poses.thigh===2 && lib.lock==='58a929fcc820', 'two pictures each, from the locked figure (' + lib.lock + ')');
  require('./src/matchday/iso-assets.js'); require('./src/matchday/renderers/iso-actors.js'); const ACT = MD.iso.actors, was = MD.isoAssets.library;
  const pose = (pl, L) => { MD.isoAssets.library = () => L; const o = ACT.poseFor(Object.assign({ action: 'none', actionPhase: 0, movement: 'idle', speedMs: 0 }, pl), { dir: 'S', cyc: 0.3, dist: 0 }, 0); MD.isoAssets.library = was; return o.pose; };
  ok(pose({ action: 'chest', actionPhase: 0.2 }, lib)==='chest' && pose({ action: 'thigh', actionPhase: 0.2 }, lib)==='thigh', 'a man bringing it down is drawn on his chest or his thigh');
  ok(pose({ action: 'chest', actionPhase: 0.2 }, null)==='receive' && pose({ action: 'thigh', actionPhase: 0.2 }, null)==='receive', 'the painted style shows its first touch for both');
  const ui = fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8');
  ok(['bounce', 'chest', 'thigh', 'deflect'].every(k => new RegExp(`\\['${k}', '`).test(ui)) && /Review actions/.test(ui), 'the review of actions has the C2a kinds');
  // Changed at Stage Q, Q-b5a (UI04; John, 16 December 2026: "Remove the entire Development Build section from the customer-facing game.
  // However, please retain the development and testing functionality in a separate development-only build"). This check used to read
  // the rule as it was: a version with "-dev" or "-matchday" in its name. The rule is now the file: the review is between the DEV marks,
  // which build.py takes out of the customer game, and what is kept of it in a development file asks that the file is one. So the check
  // reads that, and test-dev-split.js holds the built files to it. What it is for has not changed: never in the game a customer plays.
  ok(/const reviewBuild = \(\) => PREVIEW_ANY;/.test(ui) && /\/\*DEV<\*\/\n\/\/ -+ the style preview[\s\S]*function findMovement[\s\S]*?\n\/\*>DEV\*\//.test(ui) && ['mvreview', 'mv-want', 'mv-find'].every(a => new RegExp(`case '${a}': if \\(reviewBuild\\(\\)`).test(ui)) && /function findMovement[\s\S]{0,1200}E\.restore\(JSON\.parse\(JSON\.stringify\(st\)\)\)/.test(ui), 'only in a development file (between the marks the customer game is built without), and in a copy of the game, never the save');
}

console.log(`\n${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
