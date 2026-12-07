// ============================================================================
//  Goalkeeper-save variety, fitted to each shot (stage C2d: the measure proposed to John)
//
//  John, 7 December 2026, 10:08, on test-shootout.js's "saves are not all alike" (more saves of other kinds than full-length
//  dives in a fixed sample of 60 matches, which came to a tie at 56 and 56): "use a larger sample and recommend a meaningful
//  way of measuring goalkeeper-save variety, ensuring the type of save is appropriate to the circumstances of the shot. I don't
//  want the test simply changed from requiring a majority to allowing a tie."
//
//  This measures every save of open play and every direct free kick saved (penalties and shoot-outs are their own, and are
//  measured in test-penalty.js and test-shootout.js), as the game draws it, in the scene the renderers draw:
//
//    the circumstances   how the ball comes to him: its height where he meets it (low under 0.75 m, middle, high from 1.45 m, the heights at which the game changes its catch),
//                        how far it is from where he stood as it was struck (at him under 1.2 m, a stretch to 2.5 m, beyond
//                        that a dive), how far out it was struck from (close in up to 13 m from the goal; from range when the ball has more than 25 m to travel to him), and
//                        what became of it (held, parried back out, turned behind)
//    the save drawn      the keeper's action and picture at the contact: a catch (high, chest, low), the smother, the punch,
//                        the fingertips over the bar, the short dive or parry (high, at the waist, low), the full-length dive
//
//  and reports:
//    1. fit: each save drawn against the saves its circumstances allow (below). Every save should fit; each one that does not
//       is listed.
//    2. variety: how many kinds of save are drawn, the share of the commonest (no one kind should be the greater part of all
//       saves), and the effective number of kinds (the exponential of the Shannon entropy of the mix: the number of equally
//       common kinds that would be as varied).
//    3. within each circumstance that allows more than one save, the mix drawn there (a ball at him held, a ball at full
//       stretch dived for, and so on), so that variety is never bought with a save that does not fit.
//
//  The saves each circumstance allows (what a keeper of the era would do):
//    held, at him                      a catch at the ball's height; a smother if it is at a forward's feet close in
//    held, a stretch or a dive away    a catch reaching (high) or going down to it (low); a full-length dive and hold from close in
//    parried back out, at him          a parry at the ball's height; both fists for a high ball
//    parried back out, a stretch       a short dive or parry; a full-length dive from close in
//    parried back out, a dive away     a full-length dive (close in) or a short dive
//    turned behind, high               fingertips over the bar; a full-length dive or a parry if it is wide of him
//    turned behind, not high           round the post: a full-length dive from close in, a short dive or parry from further out
//
//    node tools/save-variety.js [--matches 400] [--seed 1991] [--json out.json]
// ============================================================================
'use strict';
const path = require('path');
const A = require(path.join(__dirname, 'ball-audit.js'));
const MD = globalThis.Matchday; const PR = MD.iso.projection;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0? process.argv[i + 1] : d; };
const N = +arg('matches', 400), seed = +arg('seed', 1991), jsonOut = arg('json', '');
const PX = 105, PY = 68;

// the kind of save drawn, from the keeper's action and picture at the contact
function kindOf(pl, pose){
  const a = pl.action, d = pl.actionDetail || {};
  if (a==='catch'){ const zm = (d.z||0)*PR.BALL_Z_M; return zm < 0.8? 'catch low' : zm < 1.45? 'catch chest' : 'catch high'; }
  if (a==='smother') return 'smother';
  if (a==='punch') return 'fists';
  if (a==='tip') return 'fingertips over';
  if (a==='dive'){ if (pose==='fulldive' || d.full) return 'full-length dive'; const zm = (d.z||0)*PR.BALL_Z_M; return zm < 0.68? 'short dive low' : zm < 1.2? 'parry at the waist' : 'short dive high'; }
  return 'other: ' + a;
}
// what its circumstances allow
function allowed(c){
  const catches = c.height==='low'? ['catch low'] : c.height==='high'? ['catch high'] : ['catch chest'];
  if (c.became==='held'){
    if (c.reach==='at him') return catches.concat(c.close? ['smother'] : []);
    return ['catch high', 'catch chest', 'catch low'].filter(k => c.height==='high'? k!=='catch low' : c.height==='low'? k!=='catch high' : true).concat(!c.range? ['full-length dive'] : [], c.height==='low'? ['short dive low'] : []);
  }
  if (c.became==='parried'){
    const short = ['short dive low', 'parry at the waist', 'short dive high'];
    if (c.reach==='at him') return short.concat(c.height==='high'? ['fists'] : []);
    return short.concat(!c.range? ['full-length dive'] : []);
  }
  // turned behind
  if (c.height==='high') return ['fingertips over', 'full-length dive', 'short dive high', 'parry at the waist'];
  return ['full-length dive', 'short dive low', 'parry at the waist', 'short dive high'];
}

const rows = [];
for (const p of A.matches(seed, N)){
  const sc = MD.createScene(p);
  const evById = {}; for (const e of p.events) evById[e.id] = e;
  for (let i = 0; i < sc.keyframes.length; i++){
    const k = sc.keyframes[i]; if (!(k.kind==='arrive' && k.save && k.carrier)) continue;
    const pk = sc.keyframes[i - 1]; if (!pk || pk.kind!=='launch') continue;
    const e = evById[k.eventId] || evById[pk.eventId] || {}; if (e.setPiece==='pen') continue;
    const s = sc.getSceneAt(k.t); const pl = s.players.find(q => q.id===k.carrier); if (!pl) continue;
    const at0 = sc.getSceneAt(pk.t).players.find(q => q.id===k.carrier);   // where he stood as it was struck
    const zm = (k.z1||0)*3;
    const reachM = at0? Math.hypot((k.x - at0.x)*PX, (k.y - at0.y)*PY) : 0;
    const dist = Math.hypot(((k.x > 0.5? 1 : 0) - pk.x)*PX, (0.5 - pk.y)*PY), flight = Math.hypot((k.x - pk.x)*PX, (k.y - pk.y)*PY);   // (from the goal, and the ball's own way to him: the game's full-length dive is for a ball struck from within 25 m of where it reaches him)
    const nk = sc.keyframes[i + 1]; const behind = !!(nk && nk.kind==='launch' && sc.keyframes[i + 2] && (sc.keyframes[i + 2].x < 0.012 || sc.keyframes[i + 2].x > 0.988) && !k.catch);
    const c = { height: zm < 0.75? 'low' : zm >= 1.45? 'high' : 'middle', reach: reachM < 1.2? 'at him' : reachM <= 2.5? 'a stretch' : 'a dive away', close: dist <= 13, mid: dist > 13 && flight <= 25, range: flight > 25,
      became: k.catch? 'held' : behind? 'behind' : 'parried', freeKick: e.setPiece==='fk' };
    const { pose } = A.poseFor(pl); const kind = kindOf(pl, pose); const fits = allowed(c).includes(kind);
    rows.push({ matchId: p.matchId, t: k.t, keeper: pl.name, kind, fits, c, reach: +reachM.toFixed(2), height: +zm.toFixed(2), dist: +dist.toFixed(1) });
  }
}
const n = rows.length, mix = {}; for (const r of rows) mix[r.kind] = (mix[r.kind]||0) + 1;
const kinds = Object.keys(mix).sort((a, b) => mix[b] - mix[a]);
const top = kinds.length? mix[kinds[0]]/n : 0, H = -kinds.reduce((h, k) => { const q = mix[k]/n; return h + q*Math.log(q); }, 0);
const byCirc = {}; for (const r of rows){ const key = r.c.became + ', ' + r.c.reach + (r.c.became==='behind'? ', ' + (r.c.height==='high'? 'high' : 'not high') : ''); (byCirc[key] = byCirc[key] || {})[r.kind] = (byCirc[key][r.kind]||0) + 1; }
const misfits = rows.filter(r => !r.fits);
console.log(`goalkeeper-save variety, players measured: ${A.STYLE_NAME}`);
console.log(`${N} matches (seed ${seed}), ${n} saves (open play and direct free kicks)\n`);
console.log(`1. fit: ${n - misfits.length} of ${n} saves (${(100*(n - misfits.length)/Math.max(1, n)).toFixed(1)}%) are a save their circumstances allow`);
for (const r of misfits.slice(0, 12)) console.log(`     ${r.matchId} t=${r.t} ${r.keeper}: ${r.kind} for a ball ${r.c.became}, ${r.c.reach} (${r.reach} m), ${r.c.height} (${r.height} m), struck from ${r.dist} m`);
console.log(`\n2. variety: ${kinds.length} kinds of save; the commonest (${kinds[0]}) ${(100*top).toFixed(1)}% of all; effective number of kinds ${Math.exp(H).toFixed(1)}`);
for (const k of kinds) console.log(`     ${k.padEnd(20)} ${String(mix[k]).padStart(5)}  ${(100*mix[k]/n).toFixed(1)}%`);
console.log('\n3. by circumstance:');
for (const key of Object.keys(byCirc).sort()){ const m = byCirc[key], t = Object.values(m).reduce((a, b) => a + b, 0); console.log(`     ${key.padEnd(34)} ${String(t).padStart(5)}: ` + Object.keys(m).sort((a, b) => m[b] - m[a]).map(k => `${k} ${m[k]}`).join(', ')); }
const out = { style: A.STYLE, styleName: A.STYLE_NAME, seed, matches: N, saves: n, fit: n? (n - misfits.length)/n : 1, misfits, kinds: kinds.length, mix, commonestShare: top, effectiveKinds: Math.exp(H), byCircumstance: byCirc };
if (jsonOut) require('fs').writeFileSync(jsonOut, JSON.stringify(out, null, 1));
module.exports = out;
