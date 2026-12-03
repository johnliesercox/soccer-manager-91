// ============================================================================
//  Milestone 4, Stage R, round 4: the research switch. NOT PART OF THE GAME.
//  tools/visual-rnd/stage-r/preview_r4.py copies this file into a scratch copy
//  of the game and builds a preview from it; nothing in src/ reads it and the
//  art library is not touched. The same match can be watched four ways:
//    A  the game as it is on the branch: the 6-frame run from the library
//    B  the 12-frame run and the 6-frame sprint start, painted (rounds 1 to 3)
//    C  the same two animations from the first Blender figure, nothing painted
//    D  the same two animations from the enhanced Blender figure of round 4:
//       its own three hairstyles, a goalkeeper with gloves, and stripes, hoops
//       and quarters taken from the figure itself
//  In B and C every outfield player and the referee wear hairstyle 0 (those
//  frames were made for one hairstyle), goalkeepers keep the library's run, and
//  the stripes are the library's layer for the matching frame of today's run.
//  In D nothing is borrowed and nobody's hairstyle is changed. Every picture
//  that is not the run or the sprint start is the library's in all four.
//  The switch changes pictures only: the match, its events and the camera are
//  the same whichever is shown, and nothing is stored.
// ============================================================================
(function(root){
  const MD = root.Matchday; if (!MD || !MD.isoSprites) return;
  const SP = MD.isoSprites; const DATA = MD.researchR3Data || null;
  // a preview may carry its own set of options (preview_r4.py --ref-d2: A, D and D2 for the proportions question of 3 December):
  // DATA.modes names them in order, DATA.says describes them, DATA.full lists those with a row for each hairstyle and the keeper
  const MODES = (DATA && DATA.modes) || ['A', 'B', 'C', 'D']; const FULL = (DATA && DATA.full) || ['D']; const full = m => FULL.indexOf(m) >= 0;
  const LABEL = {}; MODES.forEach(m => { LABEL[m] = m; });
  const SAYS = (DATA && DATA.says) || { A: 'A: today\'s 6-frame run', B: 'B: new run, painted', C: 'C: new run, first Blender figure', D: 'D: new run, enhanced Blender figure' };
  const R = MD.researchR3 = { mode: 'A', mark: false, ready: false, LABEL, POSES: { stride: 12, accel: 6 }, counts: { starts: 0 }, bytes: {} };
  try { const m = root.location && /[?&]anim=([a-z0-9]+)/i.exec(root.location.search || ''); if (m && LABEL[m[1].toUpperCase()]) R.mode = m[1].toUpperCase(); if (root.location && /[?&]mark=1/.test(root.location.search || '')) R.mark = true; } catch(e){ /* no address: a tool */ }
  if (root.__sm91Research) R.mode = String(root.__sm91Research);

  // ---- the two animations' skeletons (from poses-r.js; here so that tools/foot-slip.js can measure them in the game) ----
  const skeleton = () => SP.pose('idle', 0);
  function leg(j, side, f, z, kneeAhead){ const hip = j['hip'+side]; j['foot'+side] = [f, hip[1], z]; j['knee'+side] = [(hip[0]+f)/2 + (kneeAhead||0), hip[1], (hip[2]+z)/2 + 0.02]; }
  function arm(j, side, f, s, z, elF, elS, elZ){ j['hand'+side] = [f, s, z]; j['el'+side] = [elF, elS, elZ]; }
  const UPPER = ['pelvis','chest','neck','head','shL','shR','elL','elR','handL','handR'];
  function leanBody(j, f, dz){ for (const k of UPPER){ j[k][0] += f*(j[k][2]/1.5); j[k][2] += dz||0; } }
  const drop = (j, dz) => { for (const k of UPPER.concat(['hipL','hipR'])) j[k][2] += dz; };
  function strideLeg(u, reach){
    u = ((u % 1) + 1) % 1; const K = [ [0, reach, 0.05, 0.02], [0.15, 0.06, 0.05, 0.05], [0.35, -reach, 0.07, 0.0], [0.5, -reach*0.75, 0.34, -0.05], [0.7, 0.12, 0.3, 0.2], [0.9, reach*0.95, 0.14, 0.1], [1, reach, 0.05, 0.02] ];
    for (let i=0;i<K.length-1;i++) if (u <= K[i+1][0]){ const a = K[i], b = K[i+1], t = (u - a[0])/(b[0] - a[0]), s = t*t*(3 - 2*t), e = (i < 2)? t : s;
      return [a[1] + (b[1]-a[1])*e, a[2] + (b[2]-a[2])*s, a[3] + (b[3]-a[3])*s]; }
    return [reach, 0.05, 0.02];
  }
  function stride(frame, n, reach, lean, armSwing){
    const u = frame/n, j = skeleton(); const L = strideLeg(u, reach), Rr = strideLeg(u + 0.5, reach);
    leg(j, 'L', L[0], L[1], L[2]); leg(j, 'R', Rr[0], Rr[1], Rr[2]);
    const a = Math.sin((u - 0.02)*Math.PI*2)*armSwing;
    arm(j, 'L', -a + 0.06, -0.27, 1.12 + 0.1*Math.max(0, -a/armSwing), -0.45*a - 0.06, -0.31, 1.22);
    arm(j, 'R', a + 0.06, 0.27, 1.12 + 0.1*Math.max(0, a/armSwing), 0.45*a - 0.06, 0.31, 1.22);
    const bob = 0.035*Math.cos(u*Math.PI*4); leanBody(j, lean, -0.03 + bob); return j;
  }
  const NEW = { stride: f => stride(f, 12, 0.36, 0.12, 0.3), accel: f => { const j = stride(f, 6, 0.26, 0.3, 0.36); drop(j, -0.07); j.head[0] -= 0.03; j.head[2] += 0.02; return j; } };
  const pose0 = SP.pose; SP.pose = (name, frame) => NEW[name]? NEW[name](((frame % R.POSES[name]) + R.POSES[name]) % R.POSES[name]) : pose0(name, frame);

  // ---- which picture of the run: the stride by the distance covered, as the game does it; the sprint start when he has
  //      just put on speed. Players in these matches jog at about 3.6 m/s for two fifths of the time and are rarely any
  //      faster, so "a sprint start" is: at 4 m/s or more, and 2 m/s or more faster than half a second (of match time)
  //      ago. It shows for his next three metres, or until he slows. Nothing reads a clock. ----
  const RISE = 2.0, FAST = 4.0, WINDOW = 0.5, HOLD_M = 3.0;
  R.note = function(pl, a, t){
    let h = a.r3h; if (!h || (h.length && (t < h[h.length-1][0] || t - h[h.length-1][0] > 1))){ h = a.r3h = []; a.r3on = false; }
    const v = pl.speedMs || 0; if (!h.length || t > h[h.length-1][0]) h.push([t, v]);
    while (h.length > 1 && h[1][0] <= t - WINDOW) h.shift();
    if (!a.r3on && v >= FAST && v - h[0][1] >= RISE){ a.r3on = true; a.r3at = a.dist || 0; }
    else if (a.r3on && (v < 3.0 || (a.dist || 0) - a.r3at >= HOLD_M)) a.r3on = false;
  };
  // counted where it is drawn (the view also works poses out ahead of time, which is not a sprint start anyone saw)
  const lastDrawn = new Map(); R.drawn = function(key, now){ const l = lastDrawn.get(key); if (l===undefined || now - l > 700) R.counts.starts++; lastDrawn.set(key, now); };
  const frac = a => { const c = a.cyc || 0; return c - Math.floor(c); };
  R.runPose = (pl, a) => a.r3on? { pose: 'accel', frame: Math.floor(frac(a)*6) % 6 } : { pose: 'stride', frame: Math.floor(frac(a)*12) % 12 };
  R.stridePose = a => ({ pose: 'stride', frame: Math.floor(frac(a)*12) % 12 });

  // ---- the pictures ----
  const S = {}; MODES.forEach(m => { if (m!=='A') S[m] = {}; }); R.full = () => full(R.mode);                 // group -> scale -> { w, plane (one byte a pixel: 0 clear, else material*8 + tone + 1), pat (a shirt pixel's pattern value), ... }
  const doc = root.document || null;
  function decode(src){ return new Promise(res => { const im = new root.Image(); im.onload = () => { const cv = doc.createElement('canvas'); cv.width = im.width; cv.height = im.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0); res({ w: im.width, h: im.height, data: cx.getImageData(0, 0, im.width, im.height).data }); }; im.onerror = () => res(null); im.src = src; }); }
  async function loadAll(){
    if (!DATA || !doc) return;
    for (const grp of Object.keys(S)) for (const spr of Object.keys(DATA[grp] || {})){
      const e = DATA[grp][spr]; const img = await decode(e.png); if (!img) continue; const plane = new Uint8Array(img.w*img.h), pat = new Uint8Array(img.w*img.h);
      for (let i=0, o=0; o<plane.length; i+=4, o++) if (img.data[i+3]){ plane[o] = 1 + (img.data[i] >> 4)*8 + Math.max(0, Math.min(7, Math.round((img.data[i+1] - 20)/40))); pat[o] = Math.max(0, img.data[i+2] - 128) & 7; }   // blue: 128 + the pattern value
      const set = S[grp][spr] = Object.assign({ w: img.w, h: img.h, plane, pat }, e); delete set.png;
      if (e.rows){ set.rowOf = {}; e.rows.forEach((r, i) => { set.rowOf[r] = i; }); set.colOf = {}; e.dirs.forEach((d, i) => { set.colOf[d] = i; }); }
      R.bytes[grp] = (R.bytes[grp] || 0) + plane.length + pat.length;
    }
    R.ready = true;
  }
  const cache = new Map(); const CACHE_MAX = 1600; const tables = new Map(); R.built = 0;
  const tableFor = (kit, variant) => { const k = kit.primary+'|'+kit.secondary+'|'+(kit.card||'')+'|'+variant.skin+'|'+variant.hair; let t = tables.get(k); if (!t){ if (tables.size > 200) tables.clear(); t = MD.isoAssets.paletteFor(kit, variant, (DATA && DATA.tones) || 5); tables.set(k, t); } return t; };
  // in B and C: hairstyle 0 for everybody but the keepers; in D nobody is changed
  const looks = new Map();
  R.dress = function(kit, variant){
    if (kit.gk || full(R.mode)) return [kit, variant];
    if (variant.style){ const k = variant.skin+'|'+variant.hair; let v = looks.get(k); if (!v){ v = Object.assign({}, variant, { style: 0 }); looks.set(k, v); } variant = v; }
    return [kit, variant];
  };
  // a research picture, or null (the caller then draws the library's)
  R.get = function(kit, variant, dir, pose, frame, spr, style){
    if (!R.ready) return null; let set, x, y, w, h, feet, grp;
    if (pose!=='stride' && pose!=='accel') return null;
    grp = R.mode; set = S[grp][spr]; if (!set) return null;
    // D has a row for each hairstyle and for the goalkeeper; B and C one row for everybody
    const row = full(grp)? (kit.gk? 'gk|'+pose+'|'+frame : pose+'|'+frame+'|'+(variant.style || 0)) : pose+'|'+frame;
    let r = set.rowOf[row]; const c = set.colOf[dir]; if (r===undefined && full(grp) && !kit.gk) r = set.rowOf[pose+'|'+frame+'|0'];   // a hairstyle with no row of its own: the first, as the game does
    if (r===undefined || c===undefined) return null; x = c*set.cw; y = r*set.ch; w = set.cw; h = set.ch; feet = set.feet;
    const pattern = kit.gk? 'plain' : (kit.pattern || 'plain'); const bit = pattern==='stripes'? 1 : pattern==='hoops'? 2 : pattern==='quarters' || pattern==='halves'? 4 : 0;
    const key = grp+'|'+row+'|'+spr+'|'+kit.primary+'|'+kit.secondary+'|'+pattern+'|'+(kit.gk? 'g' : '')+'|'+(kit.card||'')+'|'+variant.skin+'|'+variant.hair+'|'+dir;
    let cv = cache.get(key); if (cv){ cache.delete(key); cache.set(key, cv); return cv; }
    cv = doc.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'); const img = ctx.createImageData(w, h); const d = img.data; const table = tableFor(kit, variant); const src = set.plane, pat = set.pat, W = set.w;
    for (let yy=0, o=0; yy<h; yy++){ let i = (y + yy)*W + x; for (let xx=0; xx<w; xx++, i++, o+=4){ let v = src[i]; if (!v) continue; if (bit && ((v - 1) >> 3)===2 && (pat[i] & bit)) v += 8;   // a shirt pixel in the pattern takes the trim's colour
      const c = table[v - 1]; if (!c) continue; d[o] = c[0]; d[o+1] = c[1]; d[o+2] = c[2]; d[o+3] = 255; } }
    ctx.putImageData(img, 0, 0); cv.feet = feet; cv.spr = spr; R.built++;
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
    cache.set(key, cv); return cv;
  };

  // ---- the switch on the match screen: three buttons above the pitch, and the keys 1, 2 and 3 ----
  // the view's own redraw: a paused match is drawn again where it stands, the camera not moved on
  const redraw = () => { try { const v = root.__sm91 && root.__sm91.S && root.__sm91.S.md && root.__sm91.S.md.viewer; if (v && v.renderer && v.renderer.redraw) v.renderer.redraw(); } catch(e){ /* the next frame draws it */ } };
  R.set = function(mode){ if (!LABEL[mode] || mode===R.mode) return; R.mode = mode; paint(); redraw(); };
  function paint(){ if (!doc) return; const el = doc.getElementById('r3-bar'); if (!el) return;
    for (const b of el.querySelectorAll('button[data-r3]')){ const on = b.getAttribute('data-r3')===R.mode; b.style.background = on? '#F2C200' : 'rgba(255,255,255,0.08)'; b.style.color = on? '#14161C' : '#E8E8E8'; b.style.fontWeight = on? '700' : '400'; b.setAttribute('aria-pressed', String(on)); }
    const m = el.querySelector('button[data-r3mark]'); if (m){ m.textContent = 'Mark: '+(R.mark? 'on' : 'off'); m.style.background = R.mark? '#F2C200' : 'rgba(255,255,255,0.08)'; m.style.color = R.mark? '#14161C' : '#E8E8E8'; }
    const n = el.querySelector('span[data-r3n]'); if (n) n.textContent = SAYS[R.mode] + (R.mode==='A'? '' : '. Sprint starts shown: '+R.counts.starts); }
  function bar(){ if (!doc) return; const stage = doc.getElementById('md-stage'); let el = doc.getElementById('r3-bar');
    if (!stage){ if (el) el.remove(); return; } if (el && el.nextSibling===stage){ paint(); return; } if (el) el.remove();
    el = doc.createElement('div'); el.id = 'r3-bar'; el.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:center;margin:2px 0 4px;font:12px/1.2 system-ui,sans-serif';
    const btn = 'border:1px solid rgba(255,255,255,0.35);border-radius:6px;padding:6px 4px;flex:1 1 0;min-width:0;white-space:nowrap;cursor:pointer;font:inherit';
    el.innerHTML = MODES.map(m => '<button type="button" data-r3="'+m+'" style="'+btn+'">'+LABEL[m]+'</button>').join('')+'<button type="button" data-r3mark="1" style="'+btn+'"></button><span data-r3n="1" style="flex-basis:100%;text-align:center;color:#C9CDD2;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>';
    el.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.hasAttribute('data-r3')) R.set(b.getAttribute('data-r3')); else { R.mark = !R.mark; paint(); redraw(); } });
    stage.parentNode.insertBefore(el, stage); paint(); }
  if (doc){
    root.setInterval(bar, 400);
    doc.addEventListener('keydown', e => { const t = e.target; if (t && t.matches && t.matches('input,textarea,select')) return; if (!doc.getElementById('md-stage')) return; const m = MODES[+e.key - 1]; if (m) R.set(m); });
    loadAll();
  }
})(typeof window!=='undefined'? window : globalThis);
