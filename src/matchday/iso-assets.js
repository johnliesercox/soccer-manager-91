// ============================================================================
//  Matchday: isometric art assets (Phase 3, Milestone 2A)
//  Loads the sprite sheets and textures rendered by tools/iso-art.js and
//  serves frames with the same contract as the procedural generator:
//  Matchday.isoAssets.get(kit, variant, dir, pose, frame, spr) returns a
//  cached canvas with .feet and .spr. The sheets hold TEMPLATE colours (red
//  channel = material, green = tone); a frame is recoloured on first use for
//  its kit, skin and hair, so one sheet serves every club and every player.
//  When no sheet is loaded for a scale, or a frame is missing, the caller
//  falls back to the procedural figures (iso-sprites.js), so the view always
//  draws something. Textures: crowd strips and a grass tile per style.
//
//  Assets arrive either inlined in the build (Matchday.isoAssetData, data
//  URIs written by build.py) or from files under assets/matchday/isometric/.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  const MATS = ['SKIN','HAIR','SHIRT','TRIM','SHORTS','SOCKS','BOOTS','GLOVE','EYE','CARD','LINE','COAT','HAT','SCARF'];
  const SKINS = MD.sprites.SKINS, HAIRS = MD.sprites.HAIRS;
  const sheets = {};                               // style -> spr -> { img, manifest, keepers, crowd, grass, index }
  const cache = new Map(); const CACHE_MAX = 2400, LIB_CACHE_MAX = 5600; let builtCount = 0, libCount = 0;   // builtCount: every frame recoloured since the page loaded (for tools)
  let createCanvas = (w, h) => { const c = root.document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // Stage Q, Q-c3 (John, 21 December 2026: "Reduce unnecessary player picture and canvas creation during playback"; "Address
  // garbage collection pauses"). A match asks for about 14,000 different player pictures, and until Q-c3 each was made on a canvas
  // of its own: some 11,000 canvases a minute of play, made and thrown away, and the browser's memory clean-ups grew with them to
  // freezes of 150 to 1,800 ms on the six-times-slowed stand-in. The pictures the library makes now share small canvases ("pages",
  // each kept under the size at which a browser moves a canvas to the graphics card, so that writing a picture into one stays
  // cheap). A page is divided into cells of one size; a picture takes a cell of its size class. A cell freed when the cache gives
  // up a picture is used again by the next picture of that class, and the picture given up is marked dead (dead: true), so that
  // nothing goes on drawing it from a cell that now holds another. The pixels of every picture are exactly those it had on its own
  // canvas. Drawn at full size it is drawn straight from its cell, which puts the same pixels on the screen; drawn smaller with
  // smoothing (the zoomed-out camera) a browser blends a part of a page differently from a whole canvas at the edges, so it is first
  // copied to a canvas of its own size, one kept for each size and used again (alone()), and drawn from that as before.
  // The pages are limited to about 39 MB in all (MAX_PIXELS, what the pictures held before Q-c3): once that is used, a size class
  // with no free cell gives up its own picture longest unused (each class keeps its pictures in the order last used, lru), so that
  // the cells freed in one class cannot make the pages grow in another. A class seen for the first time always gets a page. Most
  // classes are rare (an unusual frame of an unusual pose), so a class's first page has room for four pictures, its second for
  // sixteen, then sixty-four, and so on up to the full page: no class keeps a large page nearly empty.
  const PAGE = 248, CELL_STEP = 4, MAX_PIXELS = 160*248*248; const atlas = new Map(); let pagesMade = 0, pagesInUse = 0, pagePixels = 0, atlasOn = true;   // (atlasOn: test-qc3-atlas.js compares the pages with canvases of their own)
  const clearAtlas = () => { atlas.clear(); pagesInUse = 0; pagePixels = 0; };
  function slotFor(spr, w, h){
    if (!atlasOn) return null;
    const cw = Math.ceil(w/CELL_STEP)*CELL_STEP, ch = Math.ceil(h/CELL_STEP)*CELL_STEP; if (cw > PAGE || ch > PAGE) return null;
    const bk = spr+'|'+cw+'x'+ch; let b = atlas.get(bk); if (!b){ b = { free: [], pages: 0, lru: new Map() }; atlas.set(bk, b); }
    if (b.free.length) return b.free.pop();
    const want = b.pages >= 5? 4096 : 4 << (2*b.pages), nx = Math.min(Math.floor(PAGE/cw), Math.max(1, Math.ceil(Math.sqrt(want)))), ny = Math.max(1, Math.min(Math.floor(PAGE/ch), Math.ceil(want/nx)));
    if (pagePixels + nx*cw*ny*ch <= MAX_PIXELS || !b.pages){ const page = createCanvas(nx*cw, ny*ch); const ctx = page.getContext('2d'); pagesMade++; pagesInUse++; pagePixels += nx*cw*ny*ch; b.pages++;
      for (let y=ny-1; y>=0; y--) for (let x=nx-1; x>=0; x--) b.free.push({ page, ctx, x: x*cw, y: y*ch, b });
      return b.free.pop(); }
    const k = b.lru.keys().next().value, p = b.lru.get(k); b.lru.delete(k); cache.delete(k); p.dead = true; return p.slot;
  }

  // a picture in a cell: drawn as ctx.drawImage(p.canvas, p.sx, p.sy, p.width, p.height, ...); getContext('2d').getImageData
  // reads its own pixels, as from a canvas of its own (the tools and the suites that look at a picture's pixels use it)
  function Pic(slot, w, h){ this.canvas = slot.page; this.sx = slot.x; this.sy = slot.y; this.width = w; this.height = h; this.slot = slot; this.dead = false; this.feet = 0; this.spr = 0; }
  Pic.prototype.getContext = function(){ const p = this; return { canvas: p, getImageData: (x, y, w, h) => p.slot.ctx.getImageData(p.sx + x, p.sy + y, w, h) }; };
  const forget = cv => { if (cv instanceof Pic){ cv.dead = true; cv.slot.b.lru.delete(cv.key); cv.slot.b.free.push(cv.slot); } };
  const lone = new Map();
  function alone(p){ if (!(p instanceof Pic)) return p; const k = p.width+'x'+p.height; let c = lone.get(k);
    if (!c){ c = createCanvas(p.width, p.height); c.g = c.getContext('2d'); lone.set(k, c); }
    c.g.globalCompositeOperation = 'copy'; c.g.drawImage(p.canvas, p.sx, p.sy, p.width, p.height, 0, 0, p.width, p.height); c.g.globalCompositeOperation = 'source-over'; return c; }
  let style = 'B';

  // ---- colours ----
  function hex(c){ if (!c) return '#808080'; if (c[0]==='#') return c; const m = /hsl\((\d+),(\d+)%,(\d+)%\)/.exec(c); if (!m) return '#808080'; const h=+m[1]/360, s=+m[2]/100, l=+m[3]/100; const f=n=>{ const k=(n+h*12)%12; const a=s*Math.min(l,1-l); return Math.round(255*(l - a*Math.max(-1, Math.min(k-3, 9-k, 1)))); }; return '#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join(''); }
  function rgb(c){ c = hex(c); return [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]; }
  const lum = c => { const v = rgb(c); return (0.299*v[0]+0.587*v[1]+0.114*v[2])/255; };
  // tone k of K for a base colour: from darkest (-0.42) to lightest (+0.28), middle tones near the base
  function toneRGB(base, k, K){
    const [r, g, b] = rgb(base); const u = K<=1? 0.5 : k/(K-1); const f = -0.42 + u*0.70;
    const t = x => Math.max(0, Math.min(255, Math.round(f > 0? x + (255 - x)*f : x*(1 + f))));
    return [t(r), t(g), t(b)];
  }
  // (a kit's table is the same for every picture of a player, so the quick way works it out once: tableFor below)
  function paletteFor(kit, variant, K){
    const shirt = hex(kit.primary), trim = hex(kit.secondary);
    let shorts = trim; if (Math.abs(lum(shorts)-lum(shirt)) < 0.12) shorts = lum(shirt) > 0.5? '#1F2A44' : '#F2F2F2';
    const line = style==='A'? '#000000' : (lum(shirt) > 0.8? '#2A2A2A' : '#14161C');
    const base = { SKIN: SKINS[variant.skin%SKINS.length], HAIR: HAIRS[variant.hair%HAIRS.length], SHIRT: shirt, TRIM: trim, SHORTS: shorts, SOCKS: shirt, BOOTS: '#1A1A1A', GLOVE: '#E6E6E6', EYE: '#101010', CARD: kit.card==='red'? '#D81E1E' : '#F7D117', LINE: line, COAT:'#444', HAT:'#333', SCARF:'#C8102E' };
    const table = new Array(MATS.length*8);
    for (let m=0;m<MATS.length;m++) for (let k=0;k<8;k++){ const mat = MATS[m]; table[m*8+k] = (mat==='LINE')? rgb(line) : (mat==='EYE')? rgb(base.EYE) : toneRGB(base[mat], Math.min(k, K-1), K); }
    return table;
  }

  // ---- loading ----
  function loadImage(src){ return new Promise((res, rej) => { const im = new root.Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
  // register a sheet set (already-loaded images) for a style and scale
  function register(st, spr, parts){
    // an artist's overrides sheet (same layout, template colours): any cell that holds a painted pixel replaces the
    // generated cell outright, so a thinner painted figure does not show generated pixels around it
    const dirs = parts.manifest.dirs;
    const overlay = (base, over, rows) => {
      const cv = createCanvas(base.width, base.height); const ctx = cv.getContext('2d'); ctx.drawImage(base, 0, 0);
      const ov = createCanvas(over.width, over.height); const octx = ov.getContext('2d'); octx.drawImage(over, 0, 0);
      let cells = 0;
      for (const [pose, frame, hair, y, cellW, cellH] of rows) for (let i=0;i<dirs.length;i++){
        const x = i*cellW; if (x + cellW > ov.width || y + cellH > ov.height) continue;
        const d = octx.getImageData(x, y, cellW, cellH).data; let any = false; for (let k=3;k<d.length;k+=4) if (d[k]){ any = true; break; }
        if (!any) continue;
        ctx.clearRect(x, y, cellW, cellH); ctx.drawImage(ov, x, y, cellW, cellH, x, y, cellW, cellH); cells++;
      }
      cv.overrideCells = cells; return cv;
    };
    // (a style that takes its painted players from another, D from E, is handed the very same images: the sheet put together
    // for the first is the second's too, so a build that carries both holds one copy and reads it once)
    const overlaid = (base, over, rows) => { let m = overlays.get(base); if (!m){ m = new Map(); overlays.set(base, m); } let cv = m.get(over); if (!cv){ cv = overlay(base, over, rows); m.set(over, cv); } return cv; };
    if (parts.overrides){ try { parts = Object.assign({}, parts, { img: overlaid(parts.img, parts.overrides, parts.manifest.rows) }); } catch(e){ /* keep the generated sheet */ } }
    if (parts.overridesKeepers){ try { parts = Object.assign({}, parts, { keepers: overlaid(parts.keepers, parts.overridesKeepers, parts.manifest.keepers.rows) }); } catch(e){ /* keep the generated sheet */ } }
    // a style's own library of player pictures (the Blender library, tools/blender-library/build_sheets.py): one sheet with
    // its own index, asked before the sheets above. A picture it does not hold is drawn from them as before.
    let lib = null;
    if (parts.blender && parts.blenderMeta && parts.blenderMeta.rows){ const li = new Map(); const ld = parts.blenderMeta.dirs || dirs;
      for (const [key, y, cellW, cellH, feet, x0] of parts.blenderMeta.rows) ld.forEach((dir, i) => li.set(key+'|'+dir, { x: (x0||0) + i*cellW, y, w: cellW, h: cellH, feet }));   // rows share shelves: x0 is where a row starts
      lib = { img: parts.blender, meta: parts.blenderMeta, index: li, plane: undefined }; }
    // painted stadium pieces: { name: { image, meta } }; the far stand may arrive on the older stand/standMeta fields
    const pieces = Object.assign({}, parts.pieces || {});
    if (parts.stand && parts.standMeta && !pieces.far) pieces.far = { image: parts.stand, meta: parts.standMeta, crowdImg: parts.standCrowd || null, riseImgs: parts.standRise || null };   // standCrowd: the main stand's crowd mask, as a piece's crowdImg
    parts = Object.assign({}, parts, { pieces });
    const idx = new Map();
    const expand = (rows, prefix) => { for (const [pose, frame, hair, y, cellW, cellH, feet] of rows) dirs.forEach((dir, i) => idx.set(prefix+pose+'|'+frame+'|'+hair+'|'+dir, { x: i*cellW, y, w: cellW, h: cellH, feet })); };
    expand(parts.manifest.rows, ''); expand(parts.manifest.keepers.rows, 'gk|');
    sheets[st] = sheets[st] || {}; sheets[st][spr] = Object.assign({ index: idx, lib }, parts); cache.clear(); texCache.clear();
  }
  const overlays = new Map(); const planes = new Map();   // sheets and their one-byte copies shared between styles that hold the same images
  // load from the inlined data (build) or from files; resolves when done, never rejects (missing assets = fallback)
  // per style: how many sheet sets the build carries and how many have landed (decoded or failed), so a renderer can wait
  // for its own style and draw nothing generated in the meantime
  const styleDone = {};
  const noteStyle = st => { if (!styleDone[st]){ let resolve; const promise = new Promise(r => { resolve = r; }); styleDone[st] = { expected: 0, done: 0, resolve, promise }; } return styleDone[st]; };
  const expects = st => !!(MD.isoAssetData && Object.keys(MD.isoAssetData).some(k => k.split('/')[0]===st));
  const isReady = st => !expects(st) || (styleDone[st] && styleDone[st].done >= styleDone[st].expected && styleDone[st].expected > 0) || false;
  const styleReady = st => expects(st)? noteStyle(st).promise : Promise.resolve();
  async function load(baseUrl){
    const data = MD.isoAssetData || null;
    // the style the plain Iso view draws is decoded first, the comparison styles after it
    const first = MD.isoDefaultStyle || 'B';
    const list = data? Object.keys(data).sort((a, b) => (a.split('/')[0]===first? 0 : 1) - (b.split('/')[0]===first? 0 : 1)) : [];
    for (const key of list) noteStyle(key.split('/')[0]).expected++;
    const jobs = []; const firstJobs = [];
    // a field may be a '@style/spr/field[/name]' reference to another style's data (a style that inherits its stadium
    // art, say), so the build carries one copy; resolved here, images decoded once and shared
    const deref = v => { let guard = 0; while (typeof v === 'string' && v[0]==='@' && guard++ < 8){ const [st, spr, ...path] = v.slice(1).split('/'); let x = data[st+'/'+spr]; for (const k of path) x = x? x[k] : undefined; v = x; } return v; };
    const imgCache = new Map(); const loadShared = src => { if (!src) return null; if (!imgCache.has(src)) imgCache.set(src, loadImage(src)); return imgCache.get(src); };
    for (const key of list){                              // key: "B/16"
      const [st, sprS] = key.split('/'); const spr = +sprS; const d = data[key];
      jobs.push((async () => { try {
        const f = k => deref(d[k]);
        const [img, patterns, keepers, crowd, grass, overrides, overridesKeepers, stand, blender] = await Promise.all([loadShared(f('players')), loadShared(f('patterns')), loadShared(f('keepers')), loadShared(f('crowd')), loadShared(f('grass')), loadShared(f('overrides')), loadShared(f('overridesKeepers')), loadShared(f('stand')), loadShared(f('blender'))]);
        // painted pieces load one by one so a single bad texture costs only that piece
        const pieces = {}; const pd = d.pieces || {}; const names = Object.keys(pd);
        await Promise.all(names.map(async n => { try { const p = deref(pd[n]); const image = await loadShared(p.image); let crowdImg = null; if (p.meta && p.meta.crowdMask){ try { crowdImg = await loadShared(p.meta.crowdMask); } catch(e){ crowdImg = null; } } pieces[n] = { image, meta: p.meta, crowdImg, riseImgs: await riseImages(p.meta, loadShared) }; } catch(e){ /* generated art for this piece */ } }));   // crowdImg: where a corner fan's people are (its meta.crowdMask), or null
        let standCrowd = null; { const sm = f('standMeta'); if (stand && sm && sm.crowdMask){ try { standCrowd = await loadShared(sm.crowdMask); } catch(e){ standCrowd = null; } } }
        const standRise = stand? await riseImages(f('standMeta'), loadShared) : null;
        register(st, spr, { img, patterns, keepers, crowd, grass, overrides, overridesKeepers, stand, standMeta: f('standMeta'), standCrowd, standRise, pieces, manifest: f('manifest'), blender, blenderMeta: f('blenderMeta') }); } catch(e){ /* fallback */ }
        finally { const sd = noteStyle(st); sd.done++; if (sd.done >= sd.expected) sd.resolve(); } })());
      if (st===first){ firstJobs.push(jobs[jobs.length-1]); if (firstJobs.length===list.filter(k => k.split('/')[0]===first).length) await Promise.all(firstJobs); }   // the default style lands before the rest start decoding
    }
    if (!data && baseUrl){
      for (const st of ['A','B']) for (const spr of [16, 12]) jobs.push((async () => { try { const m = await (await root.fetch(`${baseUrl}/${st}/players-${spr}.json`)).json(); const [img, patterns, keepers, crowd, grass] = await Promise.all([loadImage(`${baseUrl}/${st}/players-${spr}.png`), loadImage(`${baseUrl}/${st}/patterns-${spr}.png`), loadImage(`${baseUrl}/${st}/keepers-${spr}.png`), loadImage(`${baseUrl}/${st}/crowd-${spr}.png`), loadImage(`${baseUrl}/${st}/grass-${spr}.png`)]); register(st, spr, { img, patterns, keepers, crowd, grass, manifest: m }); } catch(e){ /* fallback */ } })());
    }
    await Promise.all(jobs);
    return available();
  }
  const available = () => Object.keys(sheets).map(st => st+': '+Object.keys(sheets[st]).join(','));
  function has(spr, st){ const s = sheets[st||style]; return !!(s && s[spr]); }

  // ---- the sheets at one byte a pixel ----
  // A player's picture used to be made by drawing his cell of the sheet onto a small canvas and reading its pixels back,
  // and a second cell for the pattern of a striped shirt: thousands of pictures in the first minute of a match (3,500 on
  // a phone, which holds two scales), each a read-back from a five-megapixel image that the browser may have to decode
  // again first. On John's phone that was a few milliseconds on most frames and the best part of a tenth of a second at
  // a cut, when twenty new pictures are wanted at once. prime(scale) reads each sheet once, a band at a time, into one
  // byte a pixel: 0 for a clear pixel, otherwise the material and tone the recolouring looks up, and for a shirt pixel
  // the pattern sheet's value as well. A picture is then written from those bytes and the kit's table with nothing
  // drawn and nothing read back. The pixels are the same (tools/sprite-reference.js holds every cell of every sheet to
  // that for a spread of kits). A sheet with a half-clear pixel or a material outside the table cannot be held this
  // way and keeps the old way, as does any picture asked for before its sheet has been read.
  const PLANE_SHIRT = 113, BAND = 96;   // 1..112: material*8 + tone + 1; 113..255: a shirt pixel, pattern value*8 + tone
  const pause = () => new Promise(r => (root.setTimeout || (f => f()))(r, 0));
  // The pattern layer holds a value of three bits (1 stripes, 2 hoops, 4 quarters) as value*scale in one channel. Sheets made
  // before 3 December 2026 were written at 60, where 5, 6 and 7 did not fit and came back as 4 (stripes and hoops lost on
  // the quarters' half of a shirt); sheets since are written at 36 and say so in their manifest (patternScale).
  const patternScaleOf = manifest => (manifest && manifest.patternScale) || 60;
  async function planeOf(src, patterns, gk, scale){
    const w = src.width, h = src.height; if (!w || !h) return null; const data = new Uint8Array(w*h);
    if (!gk && patterns && (patterns.width!==w || patterns.height!==h)) return null;   // a pattern sheet of another size: the old way
    const usePat = !gk && !!patterns;
    const cv = createCanvas(w, Math.min(BAND, h)); const ctx = cv.getContext('2d', { willReadFrequently: true }); const pc = usePat? createCanvas(w, Math.min(BAND, h)) : null; const pctx = pc? pc.getContext('2d', { willReadFrequently: true }) : null;
    for (let y0=0; y0<h; y0+=BAND){
      const bh = Math.min(BAND, h - y0); ctx.clearRect(0, 0, w, BAND); ctx.drawImage(src, 0, y0, w, bh, 0, 0, w, bh); const d = ctx.getImageData(0, 0, w, bh).data;
      let md = null; if (pctx){ pctx.clearRect(0, 0, w, BAND); pctx.drawImage(patterns, 0, y0, w, bh, 0, 0, w, bh); md = pctx.getImageData(0, 0, w, bh).data; }
      for (let i=0, o=y0*w; i<d.length; i+=4, o++){
        const a = d[i+3]; if (a===0) continue; if (a!==255) return null;                       // a half-clear pixel: the old way keeps its alpha
        const m = d[i] >> 4; if (m >= MATS.length) return null;                                 // outside the table: the old way leaves it as drawn
        const k = Math.max(0, Math.min(7, Math.round((d[i+1] - 20)/40)));
        if (m===2){ const pat = md && md[i+3]? Math.round(md[i]/(scale || 60)) : 0; if (pat > 17) return null; data[o] = PLANE_SHIRT + pat*8 + k; } else data[o] = 1 + m*8 + k;
      }
      await pause();
    }
    return { w, h, data, patterned: !!usePat };
  }
  // the library sheet the same way: its pattern value is in its own blue channel (128 + the value on a shirt pixel)
  async function libPlaneOf(src){
    const w = src.width, h = src.height; if (!w || !h) return null; const data = new Uint8Array(w*h);
    const cv = createCanvas(w, Math.min(BAND, h)); const ctx = cv.getContext('2d', { willReadFrequently: true });
    for (let y0=0; y0<h; y0+=BAND){
      const bh = Math.min(BAND, h - y0); ctx.clearRect(0, 0, w, BAND); ctx.drawImage(src, 0, y0, w, bh, 0, 0, w, bh); const d = ctx.getImageData(0, 0, w, bh).data;
      for (let i=0, o=y0*w; i<d.length; i+=4, o++){
        const a = d[i+3]; if (a===0) continue; if (a!==255) return null;
        const m = d[i] >> 4; if (m >= MATS.length) return null; const k = Math.max(0, Math.min(7, Math.round((d[i+1] - 20)/40)));
        data[o] = m===2? PLANE_SHIRT + (Math.max(0, d[i+2] - 128) & 7)*8 + k : 1 + m*8 + k;
      }
      await pause();
    }
    return { w, h, data, patterned: true };
  }
  const sharedPlane = (img, make) => { let p = planes.get(img); if (!p){ p = make(); planes.set(img, p); } return p; };
  // reads the sheets of one scale; resolves when they are ready (or cannot be held this way), never rejects
  function prime(spr, st){
    const set = sheets[st||style] && sheets[st||style][spr]; if (!set) return Promise.resolve(false);
    if (!set.priming) set.priming = (async () => {
      try { set.plane = set.img? await sharedPlane(set.img, () => planeOf(set.img, set.patterns, false, patternScaleOf(set.manifest))) : null; } catch(e){ set.plane = null; }
      try { set.keeperPlane = set.keepers? await sharedPlane(set.keepers, () => planeOf(set.keepers, null, true)) : null; } catch(e){ set.keeperPlane = null; }
      if (set.lib){ try { set.lib.plane = await sharedPlane(set.lib.img, () => libPlaneOf(set.lib.img)); } catch(e){ set.lib.plane = null; } cache.clear(); }   // pictures made before the library was read are made again from it
      // a striped kit asked of a sheet that came with no pattern sheet is plain either way; pictures made the old way stay as they are
      return !!((set.plane && set.keeperPlane) || ownPlayers(set));
    })();
    return set.priming;
  }
  const planeState = (spr, st) => { const set = sheets[st||style] && sheets[st||style][spr]; return !set? 'no sheets' : !set.priming? 'not read' : (set.plane===undefined || set.keeperPlane===undefined)? 'reading' : ((set.plane && set.keeperPlane) || ownPlayers(set))? 'ready' : 'old way'; };
  // a build of a style with a complete library carries no painted players' sheets: its library sheet is all it reads
  const ownPlayers = set => !set.img && !set.keepers && !!(set.lib && set.lib.plane);
  // a kit's table for one look, three bytes an entry, worked out once (a few hundred bytes each; a match uses about thirty)
  const tables = new Map(); const tableFor = (kit, variant, K) => { const k = style+'|'+kit.primary+'|'+kit.secondary+'|'+(kit.card||'')+'|'+variant.skin+'|'+variant.hair+'|'+K; let t = tables.get(k); if (!t){ if (tables.size >= 256) tables.clear(); const p = paletteFor(kit, variant, K); t = new Uint8Array(p.length*3); for (let i=0;i<p.length;i++){ t[i*3] = p[i][0]; t[i*3+1] = p[i][1]; t[i*3+2] = p[i][2]; } tables.set(k, t); } return t; };
  // one pixel buffer per cell size, written in full every time
  const scratch = new Map(); const scratchImage = (ctx, w, h) => { const k = w+'x'+h; let im = scratch.get(k); if (!im){ im = ctx.createImageData(w, h); scratch.set(k, im); } return im; };

  // ---- frames ----
  // a recoloured frame for a kit and variant; null when the sheet or frame is missing (caller falls back)
  let allowance = Infinity, refusedLast = false, heldOverCount = 0, heldOverLongest = 0;
  function get(kit, variant, dir, pose, frame, spr, must){
    refusedLast = false;
    const set = sheets[style] && sheets[style][spr]; if (!set) return null;
    const pattern = kit.gk? 'plain' : (kit.pattern||'plain'); const hs = (variant.style||0);
    const key = style+'|'+spr+'|'+kit.primary+'|'+kit.secondary+'|'+pattern+'|'+(kit.gk?'g':'')+'|'+(kit.card||'')+'|'+variant.skin+'|'+variant.hair+'|'+hs+'|'+dir+'|'+pose+'|'+frame;
    let cv = cache.get(key); if (cv){ cache.delete(key); cache.set(key, cv); if (cv instanceof Pic){ const L = cv.slot.b.lru; L.delete(key); L.set(key, cv); } return cv; }   // the one given up when the cache is full is the one longest unused
    // the style's own library first (a goalkeeper has a row for each hairstyle there), then the sheets
    const lib = set.lib && set.lib.plane? set.lib : null; const lk = (kit.gk? 'gk|' : '')+pose+'|'+frame+'|';
    const fl = lib? (lib.index.get(lk+hs+'|'+dir) || lib.index.get(lk+'0|'+dir)) : null;
    const f = fl || (kit.gk? set.index.get('gk|'+pose+'|'+frame+'|0|'+dir) : (set.index.get(pose+'|'+frame+'|'+hs+'|'+dir) || set.index.get(pose+'|'+frame+'|0|'+dir)));
    if (!f) return null;
    if (!fl && !(kit.gk? set.keepers : set.img)) return null;   // a build of a style with a complete library carries no painted players' sheets: there is nothing to draw a picture it lacks from
    // A style with its own library has twice the frames of movement, so early in a match more men need a picture that has
    // not been made yet in the same frame. The view allows so many new pictures a frame (allow); past that, a picture is
    // refused for this frame (the caller shows the man as he was last shown, once more) unless it must be made now.
    if (set.lib){ if (!must && allowance <= 0){ refusedLast = true; return null; } allowance--; }
    builtCount++; if (fl) libCount++;
    const bit = pattern==='stripes'? 1 : pattern==='hoops'? 2 : pattern==='quarters' || pattern==='halves'? 4 : 0;
    const SHIRT = 2, TRIM = 3;
    const plane = fl? lib.plane : (kit.gk? set.keeperPlane : set.plane);
    if (plane && f.x >= 0 && f.y >= 0 && f.x + f.w <= plane.w && f.y + f.h <= plane.h){
      // the quick way: the cell is read from the sheet's one-byte-a-pixel copy and written straight to its canvas
      const slot = slotFor(spr, f.w, f.h);   // (Stage Q, Q-c3: a cell of a shared page; null only with the pages switched off)
      const ctx = slot? slot.ctx : (cv = createCanvas(f.w, f.h)).getContext('2d'); const img = scratchImage(ctx, f.w, f.h); const d = img.data; const src = plane.data, W = plane.w; const table = tableFor(kit, variant, fl? (lib.meta.tones || set.manifest.tones) : set.manifest.tones);
      const stripe = !kit.gk && pattern!=='plain' && plane.patterned? bit : 0;
      for (let y=0, o=0; y<f.h; y++){ let i = (f.y + y)*W + f.x; for (let x=0; x<f.w; x++, i++, o+=4){
        const v = src[i]; if (!v){ d[o] = 0; d[o+1] = 0; d[o+2] = 0; d[o+3] = 0; continue; }
        let m, k; if (v < PLANE_SHIRT){ m = (v - 1) >> 3; k = (v - 1) & 7; } else { const u = v - PLANE_SHIRT; k = u & 7; m = ((u >> 3) & stripe)? TRIM : SHIRT; }
        const c = (m*8 + k)*3; d[o] = table[c]; d[o+1] = table[c+1]; d[o+2] = table[c+2]; d[o+3] = 255; } }
      if (slot){ ctx.putImageData(img, slot.x, slot.y); cv = new Pic(slot, f.w, f.h); cv.key = key; slot.b.lru.set(key, cv); } else ctx.putImageData(img, 0, 0);
      cv.feet = f.feet; cv.spr = spr;
    } else {
    const src = kit.gk? set.keepers : set.img;
    cv = createCanvas(f.w, f.h); const ctx = cv.getContext('2d'); ctx.drawImage(src, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    const img = ctx.getImageData(0, 0, f.w, f.h); const d = img.data; const table = paletteFor(kit, variant, set.manifest.tones);
    let mask = null; const pscale = patternScaleOf(set.manifest);
    if (!kit.gk && pattern!=='plain' && set.patterns){ const mc = createCanvas(f.w, f.h); const mx = mc.getContext('2d'); mx.drawImage(set.patterns, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); mask = mx.getImageData(0, 0, f.w, f.h).data; }
    for (let i=0;i<d.length;i+=4){ if (d[i+3]===0) continue; let m = d[i] >> 4; const k = Math.round((d[i+1] - 20)/40); if (mask && m===SHIRT && mask[i+3] && (Math.round(mask[i]/pscale) & bit)) m = TRIM; const c = table[m*8 + Math.max(0, Math.min(7, k))]; if (!c) continue; d[i] = c[0]; d[i+1] = c[1]; d[i+2] = c[2]; }
    ctx.putImageData(img, 0, 0); cv.feet = f.feet; cv.spr = spr; cv.fromSheet = true;   // (Stage Q, Q-c3: drawn from the sheet image, not the one-byte copy: it keeps a canvas of its own, as before)
    }
    // A style with its own library moves in more frames (an eight-frame walk and a twelve-frame run against four and six),
    // so one match's working set of pictures is over twice as many, each a smaller canvas: it is given room for them, so
    // that pictures are not made, thrown away and made again all match (which the browser pays for in long frames)
    if (cache.size >= (set.lib? LIB_CACHE_MAX : CACHE_MAX)){ const old = cache.keys().next().value; forget(cache.get(old)); cache.delete(old); }
    cache.set(key, cv); return cv;
  }

  // ---- textures ----
  const COATS = ['#2B2F3A','#3A3A3A','#4A3A2A','#5A5E66','#6B5B4A','#3B4A6B','#8A8A8A','#D04040','#F2C230','#F2F2F2','#4A7BD0','#E07030','#8A4AC0','#3AA060','#C8102E','#1D5BA4','#F0E0B0','#20B0C0','#D86090','#E8E8E8'];
  const HATS = ['#2A2A2A','#3B2E2A','#1E2A44','#444','#6B1F1F'];
  const texCache = new Map();
  // a crowd strip (family 'x' along the touchlines or 'y' along the ends, variant 0..3, standing or not),
  // recoloured with a seed and the two kits' colours; null without assets. .ox/.oy is where the strip's
  // world origin lands in the image, .metres its length.
  // how far a strip of this stand can reach from the point it is placed at, from the sheet's own table (so that a
  // painter can pass over places that cannot touch its canvas without having the strips made first); null if unknown
  function crowdReach(spr, fam){
    const set = sheets[style] && sheets[style][spr]; const list = set && set.manifest && set.manifest.crowd && set.manifest.crowd.strips? set.manifest.crowd.strips.filter(x => x.fam===fam) : null; if (!list || !list.length) return null;
    let l = 0, t = 0, r = 0, b = 0; for (const q of list){ l = Math.max(l, q.ox); t = Math.max(t, q.oy); r = Math.max(r, q.w - q.ox); b = Math.max(b, q.h - q.oy); } return { l: l + 1, t: t + 1, r: r + 1, b: b + 1 };
  }
  function crowdStrip(spr, fam, variant, up, seed, colours){
    const set = sheets[style] && sheets[style][spr]; if (!set) return null;
    const key = 'crowd|'+style+'|'+spr+'|'+fam+'|'+variant+'|'+(up?1:0)+'|'+seed+'|'+(colours||[]).join(',');
    let cv = texCache.get(key); if (cv) return cv;
    const s = set.manifest.crowd.strips.find(x => x.fam===fam && x.up===!!up && (set.manifest.crowd.strips.filter(y=>y.fam===fam && y.up===!!up).indexOf(x)===(variant%4))); if (!s) return null;
    cv = createCanvas(s.w, s.h); const ctx = cv.getContext('2d'); ctx.drawImage(set.crowd, s.x, s.y, s.w, s.h, 0, 0, s.w, s.h);
    const img = ctx.getImageData(0, 0, s.w, s.h); const d = img.data; const rnd = MD.seededRandom((seed||1) ^ (variant*7919) ^ (fam.length*0x3f3f));
    const K = set.manifest.tones; const pal = COATS.concat(colours||[], colours||[]);
    const people = []; for (let i=0;i<s.people+1;i++){ const u = rnd(); people.push({ coat: pal[Math.floor(rnd()*pal.length)], hat: HATS[Math.floor(rnd()*HATS.length)], skin: SKINS[Math.floor(rnd()*SKINS.length)], hair: HAIRS[Math.floor(rnd()*HAIRS.length)], scarf: colours && colours.length && u < 0.6? colours[Math.floor(rnd()*colours.length)] : '#C8102E' }); }
    const line = rgb(style==='A'? '#000000' : '#14161C');
    for (let i=0;i<d.length;i+=4){ if (d[i+3]===0) continue; const m = MATS[d[i] >> 4], k = Math.max(0, Math.min(7, Math.round((d[i+1] - 20)/40))); const person = people[Math.max(0, Math.min(people.length-1, d[i+2] - 129))];
      let c; if (m==='LINE') c = line; else if (m==='COAT') c = toneRGB(person.coat, Math.min(k, K-1), K); else if (m==='HAT') c = toneRGB(person.hat, Math.min(k, K-1), K); else if (m==='SKIN') c = toneRGB(person.skin, Math.min(k, K-1), K); else if (m==='HAIR') c = toneRGB(person.hair, Math.min(k, K-1), K); else if (m==='SCARF') c = toneRGB(person.scarf, Math.min(k, K-1), K); else c = [200, 0, 200];
      d[i] = c[0]; d[i+1] = c[1]; d[i+2] = c[2]; }
    ctx.putImageData(img, 0, 0); cv.ox = s.ox; cv.oy = s.oy; cv.metres = s.metres;
    texCache.set(key, cv); return cv;
  }
  function grass(spr){ const set = sheets[style] && sheets[style][spr]; return set? set.grass : null; }
  // a painted stadium piece (tools/iso_paint.py --stand / --piece): 'far', 'near', 'left', 'right' stands, 'boards',
  // 'dugout'. The image plus its meta: where the piece's front-bottom anchor corner sits in it (anchor.x/y at meta.P
  // px per metre), how many metres it covers along its axis, and where that run starts. Null when the style ships
  // without one, so the caller draws the generated art instead.
  function pieceTexture(spr, name){
    const sets = sheets[style]; if (!sets) return null;
    const exact = sets[spr]; if (exact && exact.pieces && exact.pieces[name]) return exact.pieces[name];
    // any scale (the whole-pitch camera, say): the nearest scale that ships the piece, drawn scaled by the caller via meta.P
    let best = null; for (const k of Object.keys(sets)){ const set = sets[k]; const p = set.pieces && set.pieces[name]; if (!p) continue; if (!best || Math.abs(+k - spr) < Math.abs(best.meta.P - spr)) best = p; }
    return best;
  }
  const standTexture = spr => pieceTexture(spr, 'far');
  // where a painted piece has paint: a coarse grid of its alpha (MASK_N squared cells), made once per piece, so that effects laid
  // over it (the camera flashes of a celebration) land on the stand and never on its transparent corners. Null where no
  // canvas can be read, in which case the caller draws nothing.
  const MASK_N = 48;
  function pieceMask(piece){
    if (!piece || !piece.image) return null; if (piece.mask!==undefined) return piece.mask;
    let mask = null;
    try {
      const c = createCanvas(MASK_N, MASK_N); const g = c.getContext('2d'); g.drawImage(piece.image, 0, 0, MASK_N, MASK_N);
      const d = g.getImageData(0, 0, MASK_N, MASK_N).data; mask = new Uint8Array(MASK_N*MASK_N); for (let i=0;i<mask.length;i++) mask[i] = d[i*4+3] > 160? 1 : 0;
    } catch(e){ mask = null; }
    piece.mask = mask; return mask;
  }
  // meta.riseMasks (written by tools/rise-masks.js): for each section of a stand along its run, or the one placing of a
  // corner fan, the people who may rise for a goal THERE: the piece's crowd less anyone hidden behind what stands in front
  // of that section (a dugout, an end wall, the next stand, the next section) and anyone who would rise over it. An entry
  // may be null (the section rises by the piece's plain crowd mask). Loaded with the piece; null when there are none.
  async function riseImages(meta, loadShared){
    if (!meta || !Array.isArray(meta.riseMasks)) return null;
    return Promise.all(meta.riseMasks.map(async u => { if (!u) return null; try { return await loadShared(u); } catch(e){ return null; } }));
  }
  // a corner fan's people alone: the piece with everything but its crowd made transparent (by the small mask its meta
  // carries), made once per piece. It is what rises for a goal, so the fan's walls and steps stay where they are. Null when
  // the piece has no crowd mask or no canvas can be made, in which case nothing rises there.
  // `k` (optional) is the section of a stand along its run: a section with a rise mask of its own gets its own picture
  // (made the first time it rises), every other section shares the piece's.
  function pieceCrowd(piece, k){
    if (!piece || !piece.image) return null;
    const own = piece.riseImgs && k!==undefined && k!==null? piece.riseImgs[k] : null;
    if (!own && !piece.crowdImg) return null;
    const cut = maskImg => { let cv = null;
      try {
        cv = createCanvas(piece.image.width, piece.image.height); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
        g.drawImage(piece.image, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(maskImg, 0, 0, cv.width, cv.height); g.globalCompositeOperation = 'source-over';
      } catch(e){ cv = null; }
      return cv; };
    if (own){ if (!piece.crowdBy) piece.crowdBy = new Map(); if (!piece.crowdBy.has(own)) piece.crowdBy.set(own, cut(own)); return piece.crowdBy.get(own); }   // sections with the same mask share one picture
    if (piece.crowd===undefined) piece.crowd = cut(piece.crowdImg);
    return piece.crowd;
  }
  const maskAt = (mask, u, v) => mask[Math.min(MASK_N-1, Math.floor(v*MASK_N))*MASK_N + Math.min(MASK_N-1, Math.floor(u*MASK_N))]===1;

  MD.isoAssets = { MATS, load, register, has, get, crowdStrip, crowdReach, grass, standTexture, pieceTexture, pieceMask, pieceCrowd, maskAt, MASK_N, available, paletteFor, toneRGB,
    // (Stage Q, Q-c3: clearing the cache drops its pages too; a picture still held elsewhere keeps its page and its pixels, as a
    // canvas of its own did, since no cell of a dropped page is used again)
    setStyle(s){ style = s; cache.clear(); clearAtlas(); texCache.clear(); }, getStyle(){ return style; },
    useAtlas(on){ atlasOn = !!on; cache.clear(); clearAtlas(); }, alone,
    setCanvasFactory(f){ createCanvas = f; cache.clear(); clearAtlas(); lone.clear(); texCache.clear(); scratch.clear(); }, cacheSize(){ return cache.size; }, built(){ return builtCount; }, libBuilt(){ return libCount; },
    // the view's allowance of new pictures for the frame it is about to draw (Infinity: no limit), and whether the last picture asked for was refused under it
    allow(n){ allowance = n; }, refused(){ return refusedLast; },
    // a man was shown his last picture once more under the allowance (n: how many frames running, never more than one)
    heldOver(n){ heldOverCount++; if (n > heldOverLongest) heldOverLongest = n; },
    // how many player pictures are being kept ready and what they hold in memory (four bytes a pixel): watched as the library grows
    // (Stage Q, Q-c3: bytes is now what is really held, the pages in use and any picture on a canvas of its own; pictureBytes is
    // the pictures' own pixels, the figure bytes gave before; pages counts the pages in use, pagesMade every page since loading)
    held(){ let px = 0, own = 0; for (const cv of cache.values()){ px += cv.width*cv.height; if (!(cv instanceof Pic)) own += cv.width*cv.height; } const pages = pagesInUse;
      return { pictures: cache.size, bytes: (pagePixels + own)*4, pictureBytes: px*4, pages, pagesMade, heldOver: heldOverCount, heldOverLongest }; },
    // the players' sheets the drawn style holds: how many sheet images and their pixels (a browser may keep a sheet at four
    // bytes a pixel while it is being read), and the bytes of the one-byte-a-pixel copies the pictures are made from
    sheetsHeld(){ const by = sheets[style] || {}; const seen = new Set(); let images = 0, pixels = 0, copies = 0;
      for (const k in by){ const s = by[k];
        for (const im of [s.img, s.patterns, s.keepers, s.lib && s.lib.img]) if (im && !seen.has(im)){ seen.add(im); images++; pixels += (im.width||0)*(im.height||0); }
        for (const pl of [s.plane, s.keeperPlane, s.lib && s.lib.plane]) if (pl && pl.data && !seen.has(pl)){ seen.add(pl); copies += pl.data.length; } }
      return { images, pixels, copies }; },
    // the index of the drawn style's own library of player pictures (its poses, frame counts and movement), or null
    library(st){ const by = sheets[st||style]; if (!by) return null; for (const k in by) if (by[k].lib) return by[k].lib.meta; return null; },
    prime, planeState, clear(){ cache.clear(); texCache.clear(); }, styleReady, isReady, expects };
})(typeof window!=='undefined'? window : globalThis);
