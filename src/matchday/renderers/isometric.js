// ============================================================================
//  Matchday: IsometricRenderer (Phase 3)
//  The same renderer contract as the other three (create/mount/render/
//  resize/dispose, with a pure drawFrame for headless tests), drawing the
//  scene as a 2:1 dimetric pixel-art ground: iso-projection does the maths,
//  iso-pitch and iso-stadium paint the world once per camera scale into a
//  cached image, iso-camera decides the framing, iso-actors turns a scene
//  into depth-sorted sprites, and this file blits them in order with
//  shadows, the round ball, tags and the HUD overlays. It keeps animation
//  and camera state only; everything it shows comes from the scene it is
//  handed, so it can never invent a goal or move a player.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  const C = MD.renderers.common;
  const ISO = MD.iso; const PR = ISO.projection; const DIM = PR.DIM; const SP = MD.isoSprites;
  const CAM_KEY = 'sm91-matchday-camera';
  const OUTSIDE = '#2B3036';            // the concourse beyond the painted ground
  const BALL7 = ['..111..', '.12221.', '1223221', '1232321', '1223221', '.12221.', '..111..'];
  const BALL9 = ['...111...', '..12221..', '.1222221.', '122232221', '123222321', '122232221', '.1222221.', '..12221..', '...111...'];
  const BALL_INK = { '1':'#111111', '2':'#FFFFFF', '3':'#3A3A3A' };

  // ---- the ground, painted in 256-pixel tiles on demand and kept in a small least-recently-used cache ----
  // A tile set belongs to one scale. Tiles are keyed in a grid fixed to the world origin, so a pan only
  // uncovers new tiles at the edge; a crowd-bounce variant is rendered only for tiles that hold spectators.
  const TILE = 256;
  function buildWorld(createCanvas, P, seed, colours, room){
    // the cache holds the view on screen and the view the next cut will open on, with a little over: thirty tiles on a
    // phone (7.5 MB), up to seventy-two on the largest desktop stage (19 MB); two scales may be live at once
    const tiles = new Map(); const MAX = Math.max(P >= 16? 40 : 30, Math.min(72, room||0)); let painted = 0, kept = null, job = null;
    // the tile given up when the cache is full: the least recently drawn that is not being kept for the next cut
    // (Stage Q, Q-c3, Q25: of those, the one farthest from the view last drawn, the least recently drawn among equals. Until Q-c3 it
    // was simply the least recently drawn, which when the cache was full was often a tile just off the edge of the screen: the
    // camera then moved a few pixels and a whole column of them had to be painted again in one frame. The tiles look the same
    // however they are kept; only when they are painted changes)
    let view = null;
    const giveUp = () => { let best = null, far = -1;
      for (const k of tiles.keys()){ if (kept && kept.has(k)) continue; if (!view){ best = k; break; }
        const i = k.indexOf(':'), tx = +k.slice(1, i), ty = +k.slice(i + 1); const d = Math.max(view[0] - tx, tx - view[1], view[2] - ty, ty - view[3], 0);
        if (d > far){ far = d; best = k; } }
      tiles.delete(best!==null? best : tiles.keys().next().value); };
    const blank = () => { const cv = createCanvas(TILE, TILE); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; painted++; ctx.fillStyle = OUTSIDE; ctx.fillRect(0, 0, TILE, TILE); return { cv, ctx }; };
    const store = (key, t) => { if (tiles.size >= MAX) giveUp(); tiles.set(key, t); return t; };
    function get(tx, ty, jump){
      const base = tx+':'+ty; const key = (jump? 'j' : 's') + base;
      let t = tiles.get(key); if (t){ tiles.delete(key); tiles.set(key, t); return t; }
      if (jump){ const still = tiles.get('s' + base); if (still && !still.crowd) return still; }
      if (job && job.key===key) return advance();   // wanted on screen while it was being painted ahead: the rest of it now
      const { cv, ctx } = blank();
      const crowd = ISO.stadium.drawGround(ctx, { P, ox: -tx*TILE, oy: -ty*TILE }, seed, jump, { x:0, y:0, w:TILE, h:TILE }, { colours });
      return store(key, { cv, crowd });
    }
    // A tile painted ahead of need is painted a layer of the ground at a time (ISO.stadium.groundSteps) and joins the
    // cache when its last layer is on: start() begins one, advance(now, until) carries it on until it is finished or the
    // clock passes `until`, and gives the tile back when it is whole (advance() with no clock finishes it at once). The
    // layers run in the order drawGround runs them on the one canvas, so the tile is the same tile.
    function start(tx, ty, jump){
      const base = tx+':'+ty; const key = (jump? 'j' : 's') + base; if (tiles.has(key)) return false;
      if (jump){ const still = tiles.get('s' + base); if (still && !still.crowd) return false; }
      if (job){ if (job.key===key) return true; advance(); }
      const { cv, ctx } = blank();
      job = { key, cv, crowd: false, i: 0, steps: ISO.stadium.groundSteps(ctx, { P, ox: -tx*TILE, oy: -ty*TILE }, seed, jump, { x:0, y:0, w:TILE, h:TILE }, { colours }) }; return true;
    }
    function advance(now, until){
      if (!job) return null;
      while (job.i < job.steps.length){ job.crowd = job.steps[job.i++]() || job.crowd; if (now && job.i < job.steps.length && now() >= until) return null; }
      const j = job; job = null; return store(j.key, { cv: j.cv, crowd: j.crowd });
    }
    return { P, TILE, get, look(tx0, tx1, ty0, ty1){ view = [tx0, tx1, ty0, ty1]; }, has: (tx, ty) => tiles.has('s'+tx+':'+ty), needsJump: (tx, ty) => { const t = tiles.get('s'+tx+':'+ty); return !!(t && t.crowd && !tiles.has('j'+tx+':'+ty)); }, keep(list){ kept = list? new Set(list.flatMap(t => ['s'+t[0]+':'+t[1], 'j'+t[0]+':'+t[1]])) : null; }, size: () => tiles.size, painted: () => painted, max: MAX, start, advance, building: () => !!job, dispose(){ tiles.clear(); job = null; } };
  }
  // the tiles a view of w x h at this camera needs, as [tx, ty] pairs
  function tilesIn(w, h, cam, T){ const out = []; const tx0 = Math.floor(-cam.ox/T), tx1 = Math.floor((w - cam.ox)/T), ty0 = Math.floor(-cam.oy/T), ty1 = Math.floor((h - cam.oy)/T); for (let ty=ty0; ty<=ty1; ty++) for (let tx=tx0; tx<=tx1; tx++) out.push([tx, ty]); return out; }
  // the ground painted at one scale drawn at a smaller one (k < 1): the tiles in view, each drawn k times its size, smoothed
  function drawWorldScaled(ctx, w, h, cam, world, jump, k){
    const T = world.TILE, S = T*k; const tx0 = Math.floor(-cam.ox/S), tx1 = Math.floor((w - cam.ox)/S), ty0 = Math.floor(-cam.oy/S), ty1 = Math.floor((h - cam.oy)/S);
    ctx.imageSmoothingEnabled = true; if (world.look) world.look(tx0, tx1, ty0, ty1);
    for (let ty=ty0; ty<=ty1; ty++) for (let tx=tx0; tx<=tx1; tx++){ const t = world.get(tx, ty, jump); const x0 = Math.floor(cam.ox + tx*S), y0 = Math.floor(cam.oy + ty*S); ctx.drawImage(t.cv, x0, y0, Math.floor(cam.ox + (tx+1)*S) - x0 + 1, Math.floor(cam.oy + (ty+1)*S) - y0 + 1); }
    ctx.imageSmoothingEnabled = false;
  }
  function drawWorld(ctx, w, h, cam, world, jump){
    const T = world.TILE; const tx0 = Math.floor(-cam.ox/T), tx1 = Math.floor((w - cam.ox)/T), ty0 = Math.floor(-cam.oy/T), ty1 = Math.floor((h - cam.oy)/T); if (world.look) world.look(tx0, tx1, ty0, ty1);
    for (let ty=ty0; ty<=ty1; ty++) for (let tx=tx0; tx<=tx1; tx++){ const t = world.get(tx, ty, jump); ctx.drawImage(t.cv, cam.ox + tx*T, cam.oy + ty*T); }
  }

  // ---- crisp helpers ----
  // the round ball: seven cells up to 14 px per metre, nine above, doubled on very large scales
  function drawBall(ctx, X, Y, P){
    const pat = P >= 14? BALL9 : BALL7, n = pat.length, s = P >= 26? 2 : 1, half = (n>>1)*s;
    const x0 = X - half, y0 = Y - half;
    for (const ch of ['1','2','3']){ ctx.fillStyle = BALL_INK[ch]; for (let r=0;r<n;r++){ const row = pat[r]; for (let c=0;c<n;c++) if (row[c]===ch) ctx.fillRect(x0 + c*s, y0 + r*s, s, s); } }
    return half;
  }
  function shadow(ctx, sx, sy, rx, ry, colour){ ctx.fillStyle = colour; for (let dy=-ry; dy<=ry; dy++){ const hw = Math.round(rx*Math.sqrt(Math.max(0, 1 - (dy/(ry+0.5))*(dy/(ry+0.5))))); if (hw>0) ctx.fillRect(sx - hw, sy + dy, 2*hw, 1); } }
  function ring(ctx, sx, sy, rx, ry, colour){ ctx.fillStyle = colour; for (let dy=-ry; dy<=ry; dy++){ const f = Math.sqrt(Math.max(0, 1 - (dy/(ry+0.5))*(dy/(ry+0.5)))); const hw = Math.round(rx*f); const inner = Math.round((rx-1.5)*f); if (hw>0){ ctx.fillRect(sx - hw, sy + dy, hw - inner, 1); ctx.fillRect(sx + inner, sy + dy, hw - inner, 1); } } }

  // Which player a tap means. Every figure whose drawn box is within `slop` pixels of the tap is a candidate, and the one
  // whose body is nearest the tap wins (the body sits a little below the middle of its box, above the feet), so of two
  // overlapping figures it is the one tapped on, not simply the one in front; in a dead heat the nearer figure (drawn
  // later) wins. A fingertip gets a wider slop than a mouse pointer.
  const TOUCH_SLOP = 14, POINTER_SLOP = 4;
  function pick(items, X, Y, slop){
    let best = null, bestD = Infinity; slop = slop || 0;
    for (let i=items.length-1; i>=0; i--){
      const it = items[i]; if (it.kind!=='player' || !it.box) continue; const b = it.box;
      const dx = Math.max(b.x - X, 0, X - (b.x + b.w)), dy = Math.max(b.y - Y, 0, Y - (b.y + b.h)); if (Math.hypot(dx, dy) > slop) continue;
      const d = Math.hypot(X - (b.x + b.w/2), Y - (b.y + b.h*0.6)); if (d < bestD - 0.5){ bestD = d; best = it; }
    }
    return best? best.pl : null;
  }

  const NAME_TAG = { appear: 200, linger: 330, fade: 110 };   // milliseconds of real time
  const textW = (c, t) => { const m = c.measureText && c.measureText(t); return (m && m.width) || t.length * 7; };   // tolerant of stub contexts
  const NEW_PICTURES_A_FRAME = 4;
  function drawFrame(ctx, w, h, scene, info){
    const st = info.state; const dt = info.dtReal===undefined? 1/60 : info.dtReal; const now = info.nowMs||0;
    const snap = !!info.snap || (info.sinceCut!==undefined && info.sinceCut < 0.02);
    if (snap) st.anim = {};
    const mode = info.cameraMode||'follow';
    st.noShots = !!info.fastForward;   // (Stage Q, Q-b4: the camera's short cuts are for a highlight, never for a fast-forward)
    const cam = ISO.camera.update(st, scene, w, h, mode, dt, snap, info.followP, !!info.zoomed);
    // a cut inside a highlight (the restart after a goal, the cut to the scorer; Q-b4: the cut to the linesman's flag or to a man coming off, and back) dips through black like the cut into one
    if (st.snapped && (st.cutKind==='scene' || st.cutKind==='celebration' || st.cutKind==='shot') && !info.reducedMotion && !info.still) st.dipAt = now;
    const teams = info.teams; const home = teams.home, away = teams.away;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = OUTSIDE; ctx.fillRect(0, 0, w, h);
    // the ground
    // the generated crowd (the near terrace and any gap in the painted stands) jumps: fast through the goal flash, then
    // on the beat through the first five seconds of the celebration
    const crowdUp = !info.reducedMotion && !!((scene.flash && scene.flash.age < 2.4 && Math.floor(scene.flash.age*6)%2===0) || (scene.crowd && scene.crowd.age >= 2.4 && scene.crowd.age < 5 && Math.floor(scene.crowd.age*5)%2===0));
    const world = info.world && Math.abs(info.world.P - cam.P) < 1e-6? info.world : null;
    // stage B2: zoomed out for a long free kick on a phone, the ground painted at the highlight's own scale is drawn smaller
    const scaled = !world && info.world && info.sheetP && Math.abs(info.world.P - info.sheetP) < 1e-6? info.world : null;
    if (world) drawWorld(ctx, w, h, cam, world, crowdUp);
    else if (scaled) drawWorldScaled(ctx, w, h, cam, scaled, crowdUp, cam.P/scaled.P);
    else ISO.stadium.drawGround(ctx, cam, info.seed||1, crowdUp, null, { colours: [home.kit.primary, away.kit.primary] });
    // the goals' shadows lie on the grass under everything that stands on it (a modelled piece; styles without one draw none)
    for (const end of [0, 1]) ISO.stadium.placedPiece(ctx, cam, 'goal'+end+'s');
    // the scoring side's supporters rise (painted stands; the generated crowd under them still jumps in any hole)
    if (scene.crowd && !info.reducedMotion) ISO.stadium.drawCrowdReaction(ctx, cam, scene.crowd.teamId===home.id? 'home' : 'away', scene.crowd.age, scene.crowd.intensity, { x: 0, y: 0, w, h });
    // actors
    // sprites are generated at the camera's scale when following; the whole-pitch view keeps them readable
    const spr = cam.mode==='whole'? Math.max(7, Math.round(cam.P*1.5)) : (info.sheetP || Math.round(cam.P));
    const zk = (info.sheetP && cam.mode!=='whole')? cam.P/info.sheetP : 1;   // stage B2: the players' pictures of the highlight's own scale, drawn this much smaller while the camera is zoomed out
    // a style with its own library is allowed so many new player pictures in a drawn frame (iso-assets.js); working out the
    // pictures of moments still to come, outside a drawn frame, is not limited
    if (MD.isoAssets && MD.isoAssets.allow) MD.isoAssets.allow(NEW_PICTURES_A_FRAME);
    const { items, shadows } = ISO.actors.build(scene, teams, st, now, cam, spr);
    if (MD.isoAssets && MD.isoAssets.allow) MD.isoAssets.allow(Infinity);
    const rx = Math.max(2, Math.round(spr*0.55*zk)), ry = Math.max(1, Math.round(rx/2));
    for (const s of shadows){
      if (s.ball){ shadow(ctx, s.sx, s.sy, Math.max(1, Math.round(cam.P*0.25)), Math.max(1, Math.round(cam.P*0.12)), 'rgba(0,0,0,0.4)'); continue; }
      shadow(ctx, s.sx, s.sy, rx, ry, 'rgba(0,0,0,0.28)');
      if (s.ring && info.possessionRing!==false) ring(ctx, s.sx, s.sy, Math.round(rx*1.6), Math.max(2, Math.round(ry*1.6)), 'rgba(255,255,255,0.55)');
    }
    for (const it of items){
      if (it.kind==='goal'){ ISO.stadium.drawGoal(ctx, cam, it.end, it.part, ISO.stadium.netState(scene, it.end)); continue; }
      if (it.kind==='pylon'){ ISO.stadium.drawPylon(ctx, cam, it.X, it.Y); continue; }
      if (it.kind==='ball'){
        const half = cam.P >= 14? (cam.P >= 26? 8 : 4) : 3;
        if (it.z > 0.15){ ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(it.sx - 1, it.sy + half, 2, Math.max(1, it.gsy - it.sy - half)); }   // a faint trail down to the shadow
        drawBall(ctx, it.sx, it.sy, cam.P); continue;
      }
      const sp = it.sprite;
      if (zk!==1){ const sw = Math.max(1, Math.round(sp.width*zk)), sh = Math.max(1, Math.round(sp.height*zk)), bx = it.sx - (sw>>1), by = it.sy - Math.round(sp.feet*zk);
        // (Stage Q, Q-c3: a picture of the library sits in a cell of a shared page, p.canvas at p.sx, p.sy; drawn smaller it is
        // drawn from a canvas of its own size, as before, so that its edges blend exactly as they did; iso-assets.js)
        ctx.imageSmoothingEnabled = true; ctx.drawImage(sp.canvas? MD.isoAssets.alone(sp) : sp, bx, by, sw, sh); ctx.imageSmoothingEnabled = false; it.box = { x: bx, y: by, w: sw, h: sh }; continue; }
      const bx = it.sx - (sp.width>>1), by = it.sy - sp.feet;
      if (sp.canvas) ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.width, sp.height, bx, by, sp.width, sp.height); else ctx.drawImage(sp, bx, by);
      it.box = { x: bx, y: by, w: sp.width, h: sp.height };
    }
    // a flash of contact: a header or volley struck, a catch, a parry, a block, the woodwork (two frames of a small burst,
    // then a fading ring), so the moment reads at gameplay scale
    if (scene.contact && scene.contact.age < 0.3 && !info.reducedMotion){
      const c = scene.contact; const m = PR.toMetres(c.x, c.y); const pt = PR.project(m.X, m.Y, Math.max(0, c.z||0)*PR.BALL_Z_M, cam);
      const r = Math.max(4, cam.P*0.45); const u = c.age/0.3;
      ctx.save(); ctx.translate(Math.round(pt.sx), Math.round(pt.sy)); ctx.strokeStyle = 'rgba(255,255,255,'+(0.95*(1-u)).toFixed(2)+')'; ctx.lineWidth = Math.max(1, Math.round(cam.P/14));
      if (c.age < 0.14){ ctx.beginPath(); for (let i=0;i<4;i++){ const a = i*Math.PI/2 + Math.PI/4; ctx.moveTo(Math.cos(a)*r*0.35, Math.sin(a)*r*0.35); ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); } ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, r*(0.5 + 0.9*u), 0, Math.PI*2); ctx.stroke(); ctx.restore();
    }
    // the card: a plain yellow or red rectangle held up above the referee, big enough to be read on a phone
    if (scene.ref && (scene.ref.signal==='yellow' || scene.ref.signal==='red')){
      const it = items.find(x=>x.kind==='ref');
      if (it && it.box){ const w = Math.max(4, Math.round(cam.P*0.32)), h = Math.max(5, Math.round(cam.P*0.46)); const x = it.sx + Math.round(cam.P*0.22), y = it.box.y - h + Math.round(cam.P*0.2);
        ctx.fillStyle = '#141414'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = scene.ref.signal==='red'? '#e0261c' : '#f5d327'; ctx.fillRect(x, y, w, h); }
    }
    // tags
    const font = px => `700 ${Math.round(px)}px "Courier New",Courier,monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tag = (X, Y, text, bg, below) => { const fs = 12; ctx.font = font(fs); const tw = textW(ctx, text) + 8; const th = fs + 4;
      X = Math.max(tw/2 + 2, Math.min(w - tw/2 - 2, X)); if (Y - th - 2 < 2 && below!==undefined) Y = below + th + 4;   // kept inside the picture: slid along at an edge, hung under a figure at the top
      ctx.fillStyle = bg||'rgba(0,0,0,0.75)'; ctx.fillRect(Math.round(X - tw/2), Math.round(Y - th - 2), Math.round(tw), th); ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, X, Y - th/2 - 1); };
    const sel = info.selected && info.selected.until > now? items.find(x=>x.kind==='player' && x.pl.id===info.selected.id) : null;
    if (sel && sel.box){ tag(sel.sx, sel.box.y, sel.pl.shirtNo+' '+sel.pl.name+(sel.pl.role? ' '+sel.pl.role : ''), 'rgba(230,110,0,0.9)', sel.box.y + sel.box.h); ctx.strokeStyle = '#FFD200'; ctx.lineWidth = 1; ctx.strokeRect(sel.box.x + 0.5, sel.box.y + 0.5, sel.box.w - 1, sel.box.h - 1); }
    // the name of the man on the ball (Names: on): one small label, over him. A new name waits a fifth of a second (a
    // one-touch pass names nobody), the last name lingers a third of a second after the ball has left (so it does not blink
    // between two men), a cut or a still frame shows the right name at once, and the scorer is named from the moment of his
    // goal. It hangs under the figure instead when it would cover the ball or leave the top of the picture, is slid inside
    // the picture's sides, and is left out during a fast-forward and where the tapped player's own tag already names him.
    const nt = st.nameTag || (st.nameTag = { id: null, cand: null, candSince: 0, lastSeen: 0, shownSince: 0 }); let nameBox = null;
    {
      let named = (info.names!==false && !info.fastForward && scene.named)? scene.named : null;
      // (Stage Q, Q-b4: in one of the camera's short cuts the name shown is the name of the man the cut is to, the man going off
      // or the substitute, and no name at all in a cut to the linesman: the man on the ball is out of the picture then, and
      // his name slid to the picture's edge would read as the name of whoever the cut is to)
      if (st.shot && scene.shot && scene.shot.id===st.shot) named = (info.names!==false && !info.fastForward && scene.shot.who)? { id: scene.shot.who, kind: scene.shot.kind==='off'? 'leaving' : 'substitute' } : null;
      const target = named? named.id : null;
      if (target!==nt.cand){ nt.cand = target; nt.candSince = now; }
      if ((snap && !info.reducedMotion) || info.still){ if (nt.id!==target){ nt.id = target; nt.shownSince = now - NAME_TAG.fade; } nt.lastSeen = now; }
      else {
        if (target && target===nt.id) nt.lastSeen = now;
        if (target && target!==nt.id && (now - nt.candSince >= NAME_TAG.appear || named.kind==='scorer' || named.kind==='leaving' || named.kind==='substitute')){ nt.id = target; nt.shownSince = now; nt.lastSeen = now; }
        if (nt.id && target!==nt.id && now - nt.lastSeen > NAME_TAG.linger) nt.id = null;
      }
      const it = nt.id && !(sel && sel.pl.id===nt.id)? items.find(x=>x.kind==='player' && x.pl.id===nt.id) : null;
      if (it && it.box){
        const alpha = Math.max(0, Math.min(1, (now - nt.shownSince)/NAME_TAG.fade, target===nt.id? 1 : (NAME_TAG.linger - (now - nt.lastSeen))/NAME_TAG.fade));
        const fs = 11; ctx.font = font(fs); const text = it.pl.name; const tw = Math.round(textW(ctx, text)) + 10, th = fs + 4;
        const X = Math.round(Math.max(tw/2 + 2, Math.min(w - tw/2 - 2, it.sx)));
        const ball = items.find(x=>x.kind==='ball'); const br = Math.max(3, Math.round(cam.P*0.3));
        const hits = y => !!ball && X - tw/2 - 2 < ball.sx + br && X + tw/2 + 2 > ball.sx - br && y - 2 < ball.sy + br && y + th + 2 > ball.sy - br;   // y: the label's top
        const head = Math.max(it.box.y, it.sy - Math.round(spr*zk*2.0));        // the top of his head (his picture's cell is taller than he is)
        let top = head - th - 2; if (top < 2 || hits(top)) top = it.sy + Math.round(spr*zk*0.25) + 3;   // else under his feet
        if (top + th <= h - 2 && !hits(top) && alpha > 0.02){
          ctx.save(); ctx.globalAlpha = alpha;
          ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(Math.round(X - tw/2), top, tw, th);
          ctx.fillStyle = (it.pl.teamId===home.id? home : away).kit.primary; ctx.fillRect(Math.round(X - tw/2), top, 3, th);   // his side's colour down the edge
          ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, X + 1, top + th/2 + 1); ctx.restore();
          nameBox = { id: nt.id, x: Math.round(X - tw/2), y: top, w: tw, h: th, alpha, kind: named && named.id===nt.id? named.kind : 'linger' };
        }
      }
    }
    // goal flash: a beat after the ball crosses the line, in the part of the view away from that goal
    if (scene.flash && scene.flash.type==='goal' && scene.flash.age > 0.35){
      const team = scene.flash.teamId===home.id? home : away;
      const age = scene.flash.age - 0.35; const a = Math.max(0, 1 - age/2.2);
      ctx.save(); ctx.globalAlpha = Math.min(1, a*1.6); ctx.lineJoin = 'round';
      const size = Math.min(w,h)*0.15; ctx.font = font(size); ctx.lineWidth = Math.max(3, size*0.12); ctx.strokeStyle = '#111'; ctx.fillStyle = team.kit.primary;
      const g = PR.project(scene.ball.x < 0.5? 0 : DIM.L, DIM.W/2, 0, cam);
      const cx = g.sx < w/2? w*0.68 : w*0.32, cy = g.sy < h/2? h*0.72 : h*0.28;
      ctx.strokeText('GOAL!', cx, cy); ctx.fillText('GOAL!', cx, cy);
      ctx.fillStyle = '#FFFFFF'; ctx.font = font(size*0.42); ctx.strokeText(team.short.toUpperCase(), cx, cy+size*0.75); ctx.fillText(team.short.toUpperCase(), cx, cy+size*0.75);
      ctx.restore();
    }
    const dip = st.dipAt!==undefined? (now - st.dipAt)/1000 : 9;
    const fadeIn = info.still? 1 : Math.min(info.sinceCut!==undefined? info.sinceCut/0.3 : 1, dip/0.25);   // a still frame (nothing is playing) is drawn complete
    if (fadeIn < 1){ ctx.save(); ctx.globalAlpha = 1 - Math.max(0, fadeIn); ctx.fillStyle = '#000'; ctx.fillRect(0,0,w,h); ctx.restore(); }
    if (info.fastForward){ ctx.save(); ctx.globalAlpha = 0.9; ctx.font = font(12); const label = '▶▶ NEXT HIGHLIGHT'; const bw = textW(ctx, label) + 16, bh = 20; ctx.fillStyle = '#111'; ctx.fillRect(Math.round(w/2 - bw/2), 6, Math.round(bw), bh); ctx.fillStyle = '#FFD200'; ctx.fillText(label, w/2, 6+bh/2+1); ctx.restore(); }
    return { cam, items, fading: fadeIn < 1, name: nameBox };
  }

  // ---- the renderer object ----
  // the sheets are decoded once per page; a renderer mounted while that is still in flight repaints its tiles when it lands
  let assetLoadP = null;
  function holdingFrame(ctx, w, h){
    ctx.fillStyle = OUTSIDE; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '700 13px "Courier New",Courier,monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Preparing the ground...', Math.round(w/2), Math.round(h/2)); ctx.restore();
  }
  function assetLoad(url){ if (!assetLoadP){ assetLoadP = MD.isoAssets.load(url); assetLoadP.done = false; assetLoadP.then(() => { assetLoadP.done = true; }, () => { assetLoadP.done = true; }); } return assetLoadP; }
  function create(options){
    const opts = Object.assign({}, options||{});
    if (!opts.style && MD.isoDefaultStyle) opts.style = MD.isoDefaultStyle;   // a build may name the style the plain Iso view draws with (ISO_DEFAULT in build.py)
    let container = null, canvas = null, ctx = null, teams = null, seed = 1, ro = null, lastW = 0, lastH = 0, lastTs = 0, lastFrame = null, lastScene = null, selected = null, loopTs = -1e9, settle = 0, unpainted = false, ahead = [], aheadKey = '', lastCam = null, pending = null, waveBy = 0, gone = 0, building = null, idle = 0, warming = null;
    const worlds = new Map();                                   // P -> world image (at most two: follow and whole)
    let cameraMode = opts.camera || (function(){ try { return root.localStorage.getItem(CAM_KEY) || 'close'; } catch(e){ return 'close'; } })();   // the close camera is the default (Phase 3 art direction)
    const state = { anim: {}, cx: undefined, cy: undefined };
    const nowMs = () => (root.performance && root.performance.now)? root.performance.now() : Date.now();
    const makeCanvas = (w, h) => { const c = root.document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // pixels per metre when following: wider stages get bigger figures (a desktop shows 16, a phone 12)
    // pixels per metre: 'follow' shows more pitch (16 on a desktop, 12 on a phone); 'close' sits nearer the play (24 / 16)
    // and drops to the wider scale for a highlight that needs it (chosen by the camera at the cut)
    // Stage Q, Q-d3, Q62 (John, 24 December 2026: "I would rather see the approved player artwork from the beginning than temporarily
    // display the old generated figures"). A distance is used only when its sheet of players has been read. The match waits for both of its
    // stage's (sheetsRead, matchday-ui.js); a phone turned to a size that wants one not yet read goes on at the other one, in the approved
    // figures, and takes up the new one at a cut, never in the middle of a passage. inUse is what is being drawn from; read, what could be.
    const wantWide = () => (canvas && canvas.width >= 700? 16 : ISO.camera.FOLLOW_P), wantClose = () => (canvas && canvas.width >= 700? 24 : 16);
    const read = new Set(); let inUse = new Set(); const takeUp = () => { if (inUse.size!==read.size) inUse = new Set(read); };
    const usable = P => { if (!inUse.size || inUse.has(P)) return P; let best = null; for (const q of inUse) if (best===null || Math.abs(q - P) < Math.abs(best - P)) best = q; return best; };   // (nothing read at all: as it wants, and the generated figures stand in until something is)
    const wideP = () => usable(wantWide()), closeP = () => usable(wantClose());
    const followP = (scene, hud) => {
      state.noShots = !!(hud && hud.fastForward);   // (Stage Q, Q-b4: no cut to the linesman or to a man coming off in a fast-forward; said before the scale is chosen)
      const snapNow = !!(hud && ((hud.sinceCut!==undefined && hud.sinceCut < 0.02) || hud.reducedMotion)); if (snapNow) takeUp();
      if (opts.followP) return opts.followP;
      if (cameraMode!=='close') return wideP();
      return scene? ISO.camera.chooseP(state, scene, hud && hud.segment, canvas.width, canvas.height, closeP(), wideP(), snapNow) : closeP();
    };
    // Stage B2, the wider phone camera for a long free kick (John, 5 December 2026, 15:03): "For closer free kicks, please
    // retain the existing camera where it can already accommodate the important elements of the sequence. For longer free
    // kicks, I'd like the camera to automatically zoom out sufficiently to show the taker, defensive wall, goalkeeper and
    // goal together... the normal camera returning once the sequence is complete." On a phone only (a stage under 700
    // pixels wide, or under 320 high on one turned on its side), never in open play: from shortly before the run-up the scale eases down to the largest that holds the
    // free kick's men and goal (needP, worked out once a kick), holds through the kick and the ball's flight, and eases
    // back a second after the ball arrives. The ground and the players are the highlight's own (its painted tiles, its
    // sheet), drawn smaller, so nothing new is painted or made for the zoom. MD.iso.fkZoom = false turns it off (the
    // review screen's comparison).
    function zoomOf(scene, P){
      if (!scene || !scene.freeKick || !canvas || !(canvas.width < 700 || canvas.height < 320) || cameraMode==='whole' || opts.followP) return null;   // a phone, upright (under 700 wide) or on its side (under 320 high)
      if (MD.iso.fkZoom===false || (MD.STYLE && MD.STYLE.b2===false)) return null;
      return ISO.camera.fkZoom(scene, P, canvas.width, canvas.height);
    }
    // the player sheets of the two scales this stage uses are read into their quick form (isoAssets.prime); never rejects
    const sheetIn = P => read.has(P) || !!(MD.isoAssets && MD.isoAssets.planeState && MD.isoAssets.planeState(P, opts.style || 'B')==='ready' && read.add(P));
    const readSheets = () => { if (!(MD.isoAssets && MD.isoAssets.prime && opts.style!=='none')) return Promise.resolve(); const st = opts.style;
      return Promise.all([wantClose(), wantWide()].map(P => sheetIn(P) || Promise.resolve(MD.isoAssets.prime(P)).then(ok => { if (!ok || opts.style!==st) return; read.add(P); if (!inUse.size) takeUp(); }))).then(() => {}, () => {}); };   // (the first to be read is used at once: until then there is nothing better than the generated figures)
    function worldFor(P){
      let wld = worlds.get(P); if (wld) return wld;
      if (worlds.size >= 2){ const k = worlds.keys().next().value; gone += worlds.get(k).painted(); worlds.get(k).dispose(); worlds.delete(k); }
      const cols = canvas? Math.ceil(canvas.width/TILE) + 1 : 3, rows = canvas? Math.ceil(canvas.height/TILE) + 1 : 3;   // room for the view on screen, the view of the next cut and the ring of tiles round the screen
      wld = buildWorld(makeCanvas, P, seed, [teams.home.kit.primary, teams.away.kit.primary], cols*rows*2 + 2*(cols + rows) + 4); worlds.set(P, wld); return wld;
    }
    // Working ahead. A cut used to stop the picture for several frames: the camera sampled the whole highlight to choose
    // its scale (up to eighty samples of the scene) and then a whole screen of ground tiles was painted (up to twenty, a
    // few milliseconds each), all in the one frame. The moment of a goal did the same for the cut to the scorer. That
    // work is now done beforehand, a little a frame, after the frame is drawn: the match screen says where the next cut
    // will land (during the fast-forward that leads to a highlight, and a moment before a cut inside one), the scale is
    // worked out a few samples at a time, and then the tiles it needs are painted one a frame. While the camera pans,
    // the tiles just beyond the edge it is moving towards are painted the same way. Nothing is painted ahead when the
    // cache has no room for it, and a cut that arrives before the work is finished simply does the rest itself.
    function prepare(scene, hud){
      if (!ctx || !canvas || !scene || !r.isReady()) return;
      const w = canvas.width, h = canvas.height; const seg = (hud && hud.segment) || null; const key = (scene.t||0)+':'+w+':'+h+':'+cameraMode; if (key===aheadKey) return; aheadKey = key;
      // first the scale the cut will be shown at (a few samples of the scene a frame), then the ground under it
      pending = { scene, seg, w, h, sceneAt: (hud && hud.sceneAt) || null, scale: (cameraMode==='close' && !opts.followP)? ISO.camera.planJob(scene, seg, w, h, closeP(), wideP()) : null }; ahead = []; warming = null;
    }
    function planGround(job){
      const { scene, seg, w, h } = job; if (w!==canvas.width || h!==canvas.height) return;
      const sceneAt = job.sceneAt;
      const scratch = { anim: {} };   // the live camera is not touched: the cut is worked out on a camera of its own
      const P = cameraMode==='whole'? PR.fit(w, h, DIM.runoff + 1.5).P : opts.followP? opts.followP : cameraMode!=='close'? wideP() : ISO.camera.chooseP(scratch, scene, seg, w, h, closeP(), wideP(), true);
      const cam = ISO.camera.update(scratch, scene, w, h, cameraMode==='whole'? 'whole' : 'follow', 0, true, P);
      const live = lastFrame && lastFrame.cam? lastFrame.cam.P : null; if (live!==null && worlds.has(live)){ const cur = worlds.get(live); worlds.delete(live); worlds.set(live, cur); }   // the ground on screen is never the one given up for the new scale
      const world = worldFor(P); for (const wld of worlds.values()) wld.keep(wld===world? tilesIn(w, h, cam, world.TILE) : null);   // what is painted for the cut is kept until the next one is prepared
      const wave = nowMs() < waveBy;   // a goal is on its way: the stands of the view the cut opens on are wanted risen as well
      ahead = []; for (const t of tilesIn(w, h, cam, world.TILE)){ if (!world.has(t[0], t[1])) ahead.push({ world, tx: t[0], ty: t[1], wave }); else if (wave && world.needsJump(t[0], t[1])) ahead.push({ world, tx: t[0], ty: t[1], jump: true }); }
      // and the players' pictures for the first second and a half after the cut (see warm below): a cut wants twenty
      // new pictures at once, which are made beforehand, one moment of the scene a frame, after its ground is painted
      if (sceneAt) warming = { sceneAt, scene, t: scene.t||0, end: (scene.t||0) + 1.5, first: true, cam, shadow: { anim: Object.fromEntries(Object.entries(state.anim).map(([k, a]) => [k, Object.assign({}, a)])), sceneCut: true } };
    }
    // (Since the phone measurement of 17 November.) A whole tile in one frame was still too much for a phone: about 45 ms
    // each on John's Galaxy, 141 of them a minute, which were nearly all of its slow frames. A tile painted ahead is now
    // painted a layer at a time (world.start, world.advance) inside what is left of the frame's time: the work ahead
    // stops when the frame has used AHEAD_BY ms since its drawing began, and is not begun on a frame whose own drawing
    // has already used that. A device too slow ever to have time left still gets one step every sixth frame, so a cut is
    // never left to paint everything itself. On a fast machine a tile still goes on in one frame, one tile a frame.
    const AHEAD_BY = 9, STARVED = 6;
    function begin(world, tx, ty, jump, until, after){
      if (!world.start(tx, ty, jump)) return; const t = world.advance(nowMs, until);
      if (t){ if (after) after(t); } else building = { world, after };
    }
    function paintAhead(since){
      const until = (since||0) + AHEAD_BY;
      if (nowMs() >= until && ++idle < STARVED) return; idle = 0;
      if (building){ const b = building; if (worlds.get(b.world.P)!==b.world || !b.world.building()){ building = null; } else { const t = b.world.advance(nowMs, until); if (!t) return; building = null; if (b.after) b.after(t); return; } }
      if (pending){ if (pending.scale && !pending.scale.step(3)) return; const job = pending; pending = null; planGround(job); return; }
      // a goal is coming (the match screen says so): the stands in view get their second, risen, painting ready for the
      // wave, before anything queued for a later cut, because the goal comes first
      const camNow = lastFrame && lastFrame.cam, worldNow = camNow? worlds.get(camNow.P) : null;
      if (worldNow && nowMs() < waveBy){
        for (const t of tilesIn(canvas.width, canvas.height, camNow, worldNow.TILE)) if (worldNow.needsJump(t[0], t[1])){ begin(worldNow, t[0], t[1], true, until); return; }
        // and the tiles just off screen that are already painted: the camera is still closing on the goal as the ball goes in
        const T0 = worldNow.TILE; for (const t of tilesIn(canvas.width + 2*T0, canvas.height + 2*T0, { ox: camNow.ox + T0, oy: camNow.oy + T0 }, T0)) if (worldNow.needsJump(t[0], t[1])){ begin(worldNow, t[0], t[1], true, until); return; }
      }
      while (ahead.length){ const a = ahead.shift(); if (worlds.get(a.world.P)!==a.world) continue;
        if (a.jump){ if (!a.world.needsJump(a.tx, a.ty)) continue; begin(a.world, a.tx, a.ty, true, until); return; }
        if (a.world.has(a.tx, a.ty)) continue; begin(a.world, a.tx, a.ty, false, until, t => { if (a.wave && t.crowd) ahead.push({ world: a.world, tx: a.tx, ty: a.ty, jump: true }); }); return; }   // (the cache gives up its least recently drawn tile if it is full: never one on screen, which are touched every frame)
      if (warming){ const j = warming; try { pictures(j.first? j.scene : j.sceneAt(j.t), j.shadow, j.cam); } catch(e){ warming = null; return; } j.first = false; j.shadow.sceneCut = false; j.t += 0.1; if (j.t > j.end) warming = null; return; }
      // stage B2: a free kick the phone camera zooms out for: the tiles the widest view of it will need, round where the
      // camera is now, painted before the zoom reaches them
      const zm = lastFrame && lastFrame.zoom, zc = lastFrame && lastFrame.cam;
      if (zm && zc){ const zw = worlds.get(zm.base); if (zw){ const T0 = zw.TILE, k = zm.need/zm.base, f = zm.need/zc.P, w0 = canvas.width, h0 = canvas.height;
        const cx = (w0/2 - zc.ox)*f, cy = (h0/2 - zc.oy)*f, S = T0*k;
        for (const t of tilesIn(w0 + S, h0 + S, { ox: Math.round(w0/2 - cx + S/2), oy: Math.round(h0/2 - cy + S/2) }, S)) if (!zw.has(t[0], t[1])){ begin(zw, t[0], t[1], false, until); return; } } }
      const cam = lastFrame && lastFrame.cam; if (!cam) return; const world = worlds.get(cam.P); if (!world) return;
      const T = world.TILE, w = canvas.width, h = canvas.height;
      // nothing queued for a cut: the tiles just off screen, first along the edge the camera is moving towards, then
      // (while the cache has room to spare) the rest of the ring round the screen
      if (!lastCam || cam.P!==lastCam.P) return;
      const dx = cam.ox - lastCam.ox, dy = cam.oy - lastCam.oy;   // the picture slides the other way from the camera: ox falls as the view moves right
      const tx0 = Math.floor(-cam.ox/T), tx1 = Math.floor((w - cam.ox)/T), ty0 = Math.floor(-cam.oy/T), ty1 = Math.floor((h - cam.oy)/T);
      // (stage C2d: on a slant, the edge the camera will reach first is painted first: a pan that only ever painted its columns ahead
      // used to uncover a whole row in one frame when it crossed into the next one)
      const remX = dx < 0? (tx1 + 1)*T + cam.ox - w : -(tx0*T + cam.ox), remY = dy < 0? (ty1 + 1)*T + cam.oy - h : -(ty0*T + cam.oy);   // pixels until the next column, the next row, comes into view
      const colFirst = !dy || (!!dx && remX/Math.abs(dx) <= remY/Math.abs(dy));
      for (const axis of colFirst? ['x', 'y'] : ['y', 'x']){
        if (axis==='x' && dx){ const tx = dx < 0? tx1 + 1 : tx0 - 1; for (let ty=ty0; ty<=ty1; ty++) if (!world.has(tx, ty)){ begin(world, tx, ty, false, until); return; } }
        if (axis==='y' && dy){ const ty = dy < 0? ty1 + 1 : ty0 - 1; for (let tx=tx0; tx<=tx1; tx++) if (!world.has(tx, ty)){ begin(world, tx, ty, false, until); return; } } }
      if (world.size() >= world.max) return;
      for (let ty=ty0-1; ty<=ty1+1; ty++) for (let tx=tx0-1; tx<=tx1+1; tx++) if ((ty < ty0 || ty > ty1 || tx < tx0 || tx > tx1) && !world.has(tx, ty)){ begin(world, tx, ty, false, until); return; }
    }
    // The players' pictures, made before they are shown. A picture is made the first time a player is drawn in a pose,
    // a frame of its stride and a direction, so the moments when everybody changes at once (the first strides after
    // kick-off, a cut) used to make twenty in one frame. pictures() works out what one moment of the scene will show,
    // with an animation state of its own, and so has those pictures made and cached without drawing anything; warm()
    // does it for the first seconds of the match before the clock starts (the match screen calls it), and the work
    // ahead of a cut does it for the moments after the cut, one a frame.
    const pictures = (scene, shadow, cam) => { if (!scene || !teams) return; const spr = cam.mode==='whole'? Math.max(7, Math.round(cam.P*1.5)) : Math.round(cam.P); ISO.actors.build(scene, teams, shadow, nowMs(), cam, spr); };
    function warm(sceneAt, from, span, segment){
      if (!ctx || !canvas || !teams || !r.isReady() || typeof sceneAt!=='function') return 0;
      // at the scale the first frame will be drawn at (the camera chooses it for the opening highlight, as that frame will)
      const first = sceneAt(from||0); const whole = cameraMode==='whole'; const P = whole? PR.fit(canvas.width, canvas.height, DIM.runoff + 1.5).P : followP(first, { segment: segment||null, sinceCut: 0 });
      const cam = { P, ox: 0, oy: 0, mode: whole? 'whole' : 'follow' }; const shadow = { anim: {} }; let n = 0;
      try { ISO.stadium.warmCrowd(P, seed, [teams.home.kit.primary, teams.away.kit.primary]); } catch(e){}   // and the stands' crowd strips at that scale
      for (let t = from||0; t <= (from||0) + (span||3); t += 0.05){ pictures(n? sceneAt(t) : first, shadow, cam); n++; }
      return n;
    }
    // Frames normally come from the playback loop. When nothing is playing (paused, full time) the picture still has to be
    // put right after a tap, a turn of the phone, a camera change or a cut that left it mid-fade: a still frame draws the
    // stored scene complete, without moving the camera on and without a fade.
    const playing = () => nowMs() - loopTs < 300;
    function still(){
      if (!ctx || !lastScene || !r.isReady()) return;
      const hud = r.lastHud || {}; const P = cameraMode==='whole'? PR.fit(canvas.width, canvas.height, DIM.runoff + 1.5).P : followP(lastScene, hud);
      lastFrame = drawFrame(ctx, canvas.width, canvas.height, lastScene, { teams, seed, world: worldFor(P), state, dtReal: 0, nowMs: nowMs(), cameraMode, selected, followP: P, fastForward: !!hud.fastForward, still: true, snap: !!hud.reducedMotion, reducedMotion: !!hud.reducedMotion, names: hud.names!==false });
    }
    const redraw = () => { if (!lastScene) return; if (playing()){ const t = loopTs; r.render(lastScene, r.lastHud||{}); loopTs = t; } else still(); };   // a redraw of its own is not a frame from the loop
    function onTap(e){
      if (!lastFrame || !canvas) return;
      const rect = canvas.getBoundingClientRect(); const k = canvas.width/rect.width; const X = (e.clientX - rect.left) * k, Y = (e.clientY - rect.top) * (canvas.height/rect.height);
      const finger = e.pointerType? (e.pointerType==='touch' || e.pointerType==='pen') : !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
      const best = pick(lastFrame.items, X, Y, (finger? TOUCH_SLOP : POINTER_SLOP) * k);
      if (best){ selected = { id: best.id, until: nowMs() + 3500 }; if (opts.onSelect) opts.onSelect(best); } else selected = null;
      // the tag appears with the loop's next frame; if the loop has just stopped (a tap straight after Pause) no frame is
      // coming, so the still frame is drawn once that is certain, and the camera is never stepped on by a tap
      if (!playing()) still();
      else if (root.setTimeout){ if (settle) root.clearTimeout(settle); settle = root.setTimeout(() => { settle = 0; if (!playing()) still(); }, 350); }
    }
    const r = {
      id: 'isometric',
      mount(el, presentation){
        container = el; teams = presentation.teams; seed = presentation.seed;
        if (MD.isoAssets){ MD.isoAssets.setStyle(opts.style || 'B'); if (opts.style!=='none'){ const ld = assetLoad(opts.assetUrl); if (!ld.done) ld.then(() => { if (!canvas) return; for (const wld of worlds.values()) wld.dispose(); worlds.clear(); SP.clear(); if (lastScene) r.render(lastScene, r.lastHud||{}); }); } }
        canvas = root.document.createElement('canvas'); canvas.className = 'md-canvas';
        canvas.setAttribute('role','img'); canvas.setAttribute('aria-label', presentation.teams.home.name+' v '+presentation.teams.away.name+', isometric match view');
        canvas.style.display = 'block'; canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.style.imageRendering = 'pixelated'; canvas.style.touchAction = 'manipulation';
        container.appendChild(canvas); ctx = canvas.getContext('2d');
        canvas.addEventListener('click', onTap);
        r.resize();
        if (root.ResizeObserver){ ro = new root.ResizeObserver(()=>r.resize()); ro.observe(container); }
      },
      resize(){
        if (!container || !canvas) return;
        const cw = Math.max(1, container.clientWidth), ch = Math.max(1, container.clientHeight);
        if (cw===lastW && ch===lastH) return;
        lastW = cw; lastH = ch; canvas.width = cw; canvas.height = ch; state.cx = undefined;
        for (const wld of worlds.values()) wld.dispose(); worlds.clear(); ahead = []; aheadKey = ''; lastCam = null; pending = null; building = null; warming = null;   // the whole-pitch scale depends on the stage size
        if (MD.isoAssets && (!MD.isoAssets.isReady || MD.isoAssets.isReady(opts.style || 'B'))) readSheets();   // a turned phone may use other scales
        redraw();   // sizing a canvas clears it: the picture is drawn again at once, playing or not (a phone turned while paused)
      },
      // the painted art of the style is still decoding: nothing generated is shown in its place, a plain holding frame
      // is drawn instead (the match screen waits for ready() before it starts the clock, so nothing is missed)
      ready(){ if (!MD.isoAssets || opts.style==='none' || !MD.isoAssets.expects(opts.style || 'B')) return Promise.resolve(); assetLoad(opts.assetUrl); return MD.isoAssets.styleReady(opts.style || 'B').then(readSheets).then(() => { if (!playing()) takeUp(); }); },   // the clock waits for the sheets of this stage's two scales to be read as well
      isReady(){ return unpainted || !MD.isoAssets || opts.style==='none' || MD.isoAssets.isReady(opts.style || 'B'); },
      // the painted art has not arrived in time: draw anyway, with the generated figures and stands wherever a painted one
      // is missing (each takes over as it arrives)
      proceed(){ unpainted = true; takeUp(); if (lastScene) redraw(); },
      redraw(){ redraw(); },   // a setting that changes the picture (Names) has changed: draw it again now, playing or paused
      // a review build that carries two styles of player art can change between them while a match is on the screen: the
      // style's sheets are read and the picture is drawn again where it stands (the ground is the same in both and is kept)
      setStyle(st){ if (!MD.isoAssets || !MD.isoAssets.expects(st) || opts.style==='none') return false; opts.style = st; read.clear(); inUse = new Set(); MD.isoAssets.setStyle(st); readSheets().then(() => { if (canvas && opts.style===st) redraw(); }); redraw(); return true; },
      style(){ return opts.style || 'B'; },
      // whether the approved figures of both distances this stage uses can be drawn now (Q62): the clock does not start before, for up to six seconds
      sheetsRead(){ const ok = !MD.isoAssets || !MD.isoAssets.prime || opts.style==='none' || !MD.isoAssets.expects(opts.style || 'B') || (sheetIn(wantClose()) && sheetIn(wantWide())); if (ok) takeUp(); return ok; },
      prepare, warm, expectWave(){ waveBy = nowMs() + 6000; }, aheadCount(){ return ahead.length + (pending? 1 : 0) + (building? 1 : 0) + (warming? 1 : 0); }, tilesPainted(){ let n = 0; for (const wld of worlds.values()) n += wld.painted(); return n + gone; }, worldTiles(){ let n = 0; for (const wld of worlds.values()) n += wld.size(); return n; },
      render(scene, hud){
        if (!ctx) return;
        if (!r.isReady()){ holdingFrame(ctx, canvas.width, canvas.height); r.lastHud = hud; lastScene = scene; return; }
        const ts = nowMs(); const dt = lastTs? Math.min(0.1, (ts - lastTs)/1000) : 1/60; lastTs = ts;
        r.lastHud = hud; lastScene = scene; if (hud && hud.sinceCut!==undefined) loopTs = ts;   // the playback loop always says how long since the cut
        const P = cameraMode==='whole'? PR.fit(canvas.width, canvas.height, DIM.runoff + 1.5).P : followP(scene, hud);
        const world = worldFor(P); const zoom = cameraMode==='whole'? null : zoomOf(scene, P);
        const sheetP = zoom && zoom.P!==P && Number.isInteger(P)? P : undefined;
        lastFrame = drawFrame(ctx, canvas.width, canvas.height, scene, { teams, seed, world, state, dtReal: dt, nowMs: ts, cameraMode, selected, followP: sheetP? zoom.P : P, sheetP, zoomed: !!zoom, fastForward: !!(hud && hud.fastForward), sinceCut: hud? hud.sinceCut : undefined, snap: !!(hud && hud.reducedMotion), reducedMotion: !!(hud && hud.reducedMotion), names: !(hud && hud.names===false) });
        lastFrame.zoom = zoom;
        if (hud && hud.sinceCut!==undefined){ try { paintAhead(ts); } catch(e){ ahead = []; building = null; warming = null; } lastCam = lastFrame.cam; }   // work ahead in what is left of the frame, on frames from the loop only
        // a frame drawn part-way through a fade is completed even if no frame follows it (Skip ends the match on a cut)
        if (settle){ root.clearTimeout(settle); settle = 0; }
        if (lastFrame.fading && root.setTimeout) settle = root.setTimeout(() => { settle = 0; if (!playing()) still(); }, 350);
      },
      cameraModes: ['follow', 'close', 'whole'],
      setCamera(mode){ cameraMode = mode==='whole'? 'whole' : mode==='close'? 'close' : 'follow'; try { root.localStorage.setItem(CAM_KEY, cameraMode); } catch(e){} state.cx = undefined; ahead = []; pending = null; building = null; warming = null; aheadKey = ''; redraw(); return cameraMode; },
      getCamera(){ return cameraMode; },
      debugItems(){ return (lastFrame && lastFrame.items)? lastFrame.items.map(it => ({ kind: it.kind, id: it.pl? it.pl.id : it.key, box: it.box||null, sx: it.sx, sy: it.sy })) : []; },   // for tooling: what was drawn where
      lastFrame(){ return lastFrame; },   // the camera and the drawn items of the last frame (for tools and tests)
      dispose(){ ahead = []; pending = null; building = null; warming = null; if (settle){ root.clearTimeout(settle); settle = 0; } if (ro){ ro.disconnect(); ro = null; } if (canvas){ canvas.removeEventListener('click', onTap); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); } for (const wld of worlds.values()) wld.dispose(); worlds.clear(); SP.clear(); canvas = ctx = container = lastFrame = lastScene = null; state.anim = {}; },
    };
    return r;
  }
  MD.renderers.isometric = { id:'isometric', name:'Isometric', short:'Iso', create, drawFrame, buildWorld, drawWorld, TILE, pick, TOUCH_SLOP, POINTER_SLOP, preload(url){ if (!MD.isoAssets) return Promise.resolve(); const ld = assetLoad(url); ld.then(() => { if (!MD.isoAssets.prime) return; const wide = (root.innerWidth||0) >= 700, st = MD.isoDefaultStyle || 'B'; MD.isoAssets.prime(16, st).then(() => MD.isoAssets.prime(wide? 24 : 12, st)); }, () => {}); return ld; } };   // preload: decode the sheets while the player is still in the menus, and read the two scales this screen will most likely use into their quick form
  // the two visual directions and the procedural art, selectable as views while the look is being chosen
  MD.renderers['isometric-a'] = { id:'isometric-a', name:'Iso A', short:'Iso A', create: o => Object.assign(create(Object.assign({ style:'A' }, o||{})), { id:'isometric-a' }), drawFrame };
  MD.renderers['isometric-proc'] = { id:'isometric-proc', name:'Iso M2', short:'Iso M2', create: o => Object.assign(create(Object.assign({ style:'none' }, o||{})), { id:'isometric-proc' }), drawFrame };
  // the visual R&D styles (tools/visual-rnd): C = Option A (enhanced Floyo), D = Option B (Blender direct), E = Option E
  // (Blender geometry painted through Floyo, the production set), F = an R&D variant. Each is shown only when the build
  // inlines the style, and only under ?dev or in a review build (ISO_DEFAULT) where the plain Iso view draws the default
  for (const [st, nm] of [['C', 'Iso C'], ['D', 'Iso D'], ['E', 'Iso E'], ['F', 'Iso F']]) MD.renderers['isometric-'+st.toLowerCase()] = { id:'isometric-'+st.toLowerCase(), name:nm, short:nm, create: o => Object.assign(create(Object.assign({ style:st }, o||{})), { id:'isometric-'+st.toLowerCase() }), drawFrame };
})(typeof window!=='undefined'? window : globalThis);
