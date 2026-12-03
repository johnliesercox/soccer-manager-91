// ============================================================================
//  The Blender player library: the review switch. NOT PART OF THE GAME.
//  tools/blender-library/preview.py copies this file into a scratch copy of the
//  game and builds a review preview that carries both styles of player art:
//    Painted   the painted library, style E, exactly as the game has it
//    Blender   the Blender library, style D (model D2), for every picture it
//              has so far; a picture it does not have yet is the painted one
//  Two buttons above the pitch (and the keys 1 and 2) change between them while
//  a match plays or is paused. Only pictures change: the match, its events, the
//  camera and everything stored are the same whichever is shown.
//  ?players=D on the address starts in the Blender style (for the tools).
// ============================================================================
(function(root){
  const MD = root.Matchday; const doc = root.document || null; if (!MD || !doc || !MD.isoAssets) return;
  const DATA = MD.reviewBarData || {}; const STYLES = DATA.styles || [['E', 'Painted'], ['D', 'Blender D2']]; const SAYS = DATA.says || {};
  const B = MD.reviewBar = { style: '', applied: 0 };   // '' until the first look: the build's default style is named after this file is read
  try { const m = /[?&]players=([a-z0-9]+)/i.exec(root.location.search || ''); if (m && STYLES.some(s => s[0]===m[1].toUpperCase())) B.style = m[1].toUpperCase(); } catch(e){ /* no address */ }
  const renderer = () => { try { const v = root.__sm91.S.md.viewer; return v && v.renderer && v.renderer.setStyle? v.renderer : null; } catch(e){ return null; } };
  // every match makes its own view, which starts in the build's default style: the chosen one is put on it as it appears
  function apply(){ const r = renderer(); if (r && r.style && r.style()!==B.style && r.style()!=='none' && STYLES.some(s => s[0]===r.style())){ if (r.setStyle(B.style)) B.applied++; } }
  B.set = function(st){ if (!STYLES.some(s => s[0]===st) || st===B.style) return; B.style = st; apply(); paint(); };
  function paint(){ const el = doc.getElementById('review-bar'); if (!el) return;
    for (const b of el.querySelectorAll('button[data-style]')){ const on = b.getAttribute('data-style')===B.style; b.style.background = on? '#F2C200' : 'rgba(255,255,255,0.08)'; b.style.color = on? '#14161C' : '#E8E8E8'; b.style.fontWeight = on? '700' : '400'; b.setAttribute('aria-pressed', String(on)); }
    const n = el.querySelector('span[data-says]'); if (n) n.textContent = SAYS[B.style] || ''; }
  function bar(){ if (!B.style) B.style = MD.isoDefaultStyle || STYLES[0][0]; const stage = doc.getElementById('md-stage'); let el = doc.getElementById('review-bar');
    if (!stage){ if (el) el.remove(); return; } apply(); if (el && el.nextSibling===stage){ return; } if (el) el.remove();
    el = doc.createElement('div'); el.id = 'review-bar'; el.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:center;margin:2px 0 4px;font:12px/1.2 system-ui,sans-serif';
    const btn = 'border:1px solid rgba(255,255,255,0.35);border-radius:6px;padding:7px 4px;flex:1 1 0;min-width:0;white-space:nowrap;cursor:pointer;font:inherit';
    el.innerHTML = STYLES.map(s => '<button type="button" data-style="'+s[0]+'" style="'+btn+'">'+s[1]+'</button>').join('')+'<span data-says="1" style="flex-basis:100%;text-align:center;color:#C9CDD2;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>';
    el.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-style]'); if (!b) return; e.stopPropagation(); B.set(b.getAttribute('data-style')); });
    stage.parentNode.insertBefore(el, stage); paint(); }
  root.setInterval(bar, 300);
  doc.addEventListener('keydown', e => { const t = e.target; if (t && t.matches && t.matches('input,textarea,select')) return; if (!doc.getElementById('md-stage')) return; const s = STYLES[+e.key - 1]; if (s) B.set(s[0]); });
})(typeof window!=='undefined'? window : globalThis);
