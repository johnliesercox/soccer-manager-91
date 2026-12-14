// every unnatural stationary possession of whole matches (the audit's own definition), with the record's keys either side of it
// (the Q-b1 closeout's count, 13 December 2026, kept here from the Q-b2 closeout on: MATCHDAY-STAGE-Q-B2-CLOSEOUT.md, section 3)
//   node tools/qb1-stationary-whole.js <a checkout> <seed> [matches 12] [on|off: Q-b1] [list: any word lists each one] [subs: substitution rules on]
//   e.g. node tools/qb1-stationary-whole.js . 4242 12 on "" nosubs
const path = require('path'), fs = require('fs'); const ROOT = process.argv[2]; const SEED = +process.argv[3], MATCHES = +(process.argv[4] || 12);
const E = require(path.join(ROOT, 'engine.js')); globalThis.Engine = E; globalThis.window = undefined;
for (const f of ['schema', 'capture', 'timeline', 'behaviour', 'trajectories', 'interactions', 'scene', 'playback']) require(path.join(ROOT, 'src', 'matchday', f + '.js'));
for (const f of ['sprites.js', 'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-actors.js']) require(path.join(ROOT, 'src/matchday', f));
const MD = globalThis.Matchday, EV = MD.EVENT, ACT = MD.iso.actors, GAIT = ACT.GAIT; const LIB = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/matchday/isometric/D/blender-24.json'), 'utf8')); MD.isoAssets.library = () => LIB; globalThis.__sm91StyleOverride = { home: { m: 0, p: 0, r: 0, s: 0 }, away: { m: 0, p: 0, r: 0, s: 0 } };
if (process.argv[5] === 'off') MD.STYLE.qb1 = false;
const L = 105, W = 68, FPS = 15, DT = 1/FPS; const ballLive = s => s.ball && (s.ball.state === 'travelling' || s.ball.state === 'controlled' || s.ball.state === 'loose');
function deadWindows(p, scene){ const w = [];
  for (const e of p.events){ if (e.type === EV.STOPPAGE && e.until) w.push([e.matchSecond, e.until]);
    if (e.type === EV.KICK_OFF || e.type === EV.SECOND_HALF || e.type === EV.ET_START){ let t = e.matchSecond; for (; t < e.matchSecond + 6; t += 0.1){ const s = scene.getSceneAt(t); if (s.ball && s.ball.state === 'travelling') break; } w.push([e.matchSecond - 0.01, t]); } }
  return w; }
const inW = (w, t) => w.some(x => t >= x[0] && t < x[1]);
E.CFG.SUBS.on = process.argv[7] === 'subs'; const st = E.newGame({ seed: SEED, userClub: 3 }); let M = 0; const tally = {}; let total = 0, spells = 0, waited = 0;
outer: for (let w = 0; w < 8; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver = null; st.sackOffer = null; }
  for (let i = 0; i < res.length; i += 5){ if (M >= MATCHES) break outer; let p; try { p = MD.withTimeline(MD.capture(st, res[i], st.lastWeekInfo)); } catch (e){ continue; }
    const scene = MD.createScene(p), keys = scene.keyframes, end = p.events[p.events.length - 1].matchSecond; M++; const dead = deadWindows(p, scene);
    const whistles = p.events.filter(e => e.type === EV.OFFSIDE).map(e => e.whistleAt || e.matchSecond); const beforeWhistle = t => whistles.some(w => t < w && w - t < 15);
    const isOpen = (s, t) => ballLive(s) && (!s.setPiece || (s.setPiece === 'offside' && beforeWhistle(t))) && !inW(dead, t);
    const waits = []; for (const e of p.events) if (e.type === EV.OFFSIDE && e.restartAt){ const from = e.whistleAt || e.matchSecond; let t = Math.max(from, e.restartAt); for (; t < from + 30; t += 0.1){ const s = scene.getSceneAt(t); if (s.ball && s.ball.state === 'travelling') break; } waits.push([from, t, String(e.takerId)]); }
    const A = {}; let r = null; let ki = 0;
    const fin = () => { if (!r || r.n*DT < 1) { r = null; return; } spells++; if (r.longest*DT >= 1){ total++; if ((r.wait || 0)*2 > r.n) waited++; while (ki < keys.length - 1 && keys[ki + 1].t <= r.t + 0.01) ki++; let a = ki; while (a > 0 && keys[a].t > r.t) a--; const k0 = keys[a], k1 = keys[a + 1] || {};
        const ev = (k1.eventId || k0.eventId || ''); const tag = `${k0.kind}${k0.throwin? '(throw)' : ''}${/:back$/.test(k0.eventId || '')? '(offside ball back)' : ''} -> ${k1.kind}${k1.tackle? '(tackle)' : ''}${k1.block? '(block)' : ''}${k1.shot? '(shot)' : ''}${k1.freekick? '(fk)' : ''}; same man ${k1.carrier === r.id}`;
        tally[tag] = (tally[tag] || 0) + 1; if (process.argv[6]) console.log(p.matchId, r.t.toFixed(2), (r.n*DT).toFixed(2), 'idle run', (r.longest*DT).toFixed(2), tag, Object.keys(r.shown).join(','), 'gap', (k1.t - k0.t).toFixed(2), 'into gap', (r.t - (k0.controlT || k0.t)).toFixed(2)); } r = null; };
    for (let t = 0; t < end; t += DT){ const s = scene.getSceneAt(t); const open = isOpen(s, t); const carrier = s.players.find(q => q.hasBall && !q.sentOff); const ctx = { ball: s.ball, poss: carrier? carrier.teamId : null }; let ac = null;
      for (const pl of s.players){ if (pl.sentOff) continue; let a = A[pl.id]; if (!a) a = A[pl.id] = { dir: 'S', dist: 0, lx: pl.x, ly: pl.y }; const moved = Math.hypot((pl.x - a.lx)*L, (pl.y - a.ly)*W); const cut = moved >= 12 || s.lastCut === t; if (!cut){ a.dist += moved; GAIT.advance(a, moved, pl.movement, pl.speedMs); } a.lx = pl.x; a.ly = pl.y; ACT.heading(pl, a, t, ctx, cut); const pf = ACT.poseFor(pl, a, t); a.pose = pf.pose; a.sig = pf.pose + ':' + pf.frame; if (carrier && pl.id === carrier.id) ac = a; }
      const holding = open && carrier && carrier.role !== 'GK' && s.ball.state === 'controlled' && carrier.speedMs < 0.3;
      if (holding){ if (!r || r.id !== carrier.id){ fin(); r = { id: carrier.id, n: 0, run: 0, longest: 0, shown: {}, t, sig: null }; } r.n++; if (waits.some(x => t >= x[0] && t < x[1] && x[2] === String(carrier.id))) r.wait = (r.wait || 0) + 1; const inactive = ac.pose === 'idle' || ac.sig === r.sig; r.run = inactive? r.run + 1 : 0; if (r.run > r.longest) r.longest = r.run; r.sig = ac.sig; r.shown[ac.pose + (carrier.action && carrier.action !== 'none'? '(' + carrier.action + ')' : '')] = 1; }
      else fin(); } fin(); } }
console.log(`seed ${SEED}: ${M} whole matches (actual, every picture): still a second or more ${(spells/M).toFixed(1)} a match, unnatural ${(total/M).toFixed(1)} a match (original definition; ${total} in all), of which the free-kick taker's wait after an offside ${(waited/M).toFixed(1)} a match (${waited}); revised definition ${((total - waited)/M).toFixed(1)} a match (${total - waited})`);
for (const [k, n] of Object.entries(tally).sort((a, b) => b[1] - a[1])) console.log(String(n).padStart(4), k);
