#!/usr/bin/env python3
"""
Stage R, round 3: the playable three-way preview. Builds a SCRATCH COPY of the game with a switch on the match screen:
  A  the game as it is            B  the new run and sprint start, painted (head guard on)
  C  the same from the Blender figure alone
  python3 tools/visual-rnd/stage-r/preview_r3.py --root <this checkout> --ref <round 2 Blender references>
      --painted-b <the benchmark's round 2 paintings> --painted-c <the Blender colour renders, named as paintings>
      --guard <the output of guard_library_r.py> --out <a scratch dir, made new> [--name soccer-manager-91-...html]
Nothing is written inside --root: the copy is `git archive HEAD` of it, unpacked in --out, and the approved art library in
the copy is left as it is. The research pictures go to --out/research-r3/ and reach the build as their own data file:
  research-<B|C>-<24|16|12>.png   the stride (12 frames) and the sprint start (6), 8 headings, in the sheets' template
                                  colours (R = material*16+8, G = tone*40+20), made by the game's own converter steps
                                  (match_size_r.convert) from the paintings, one hairstyle. Blue is 128 + the shirt
                                  pattern value, borrowed from the library's pattern sheet for the matching frame of
                                  today's run at the same place over the feet (nearest value where the new shirt
                                  reaches further), so stripes, hoops and quarters sit as they do in the library
  guard-<24|16|12>.png            the cells of the library that the head guard's dry run changed (hairstyle 0 and the
                                  keepers), to lay over the library in B and C
  stats.json                      sizes of all of it, for the asset-size estimate
The game's code in the copy gets four small edits (each asserted, so a change in the game stops this tool instead of
building something else): the picture store asks the research module first; the run's pose and frame come from it in B
and C; a picture it cannot supply falls back to the library's run; a mark can be drawn over a man making a sprint start.
tools/foot-slip.js in the copy is taught that the stride and the sprint start are running, so it can measure them.
"""
import argparse, base64, io, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from match_size_r import convert
from scipy import ndimage
SHIRT = 2
POSES = [('stride', 12), ('accel', 6)]
DIRS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
def stems_of(refdir):
    out = {}
    for f in sorted(os.listdir(refdir)):
        if not f.endswith('.json'): continue
        meta = json.load(open(os.path.join(refdir, f)))
        for c in meta.get('cells', []):
            if c['pose'] in ('stride', 'accel'): out.setdefault(f[:-5], set()).add((c['pose'], c['frame']))
    return out
def template(tmat, ttone):
    h, w = tmat.shape; out = np.zeros((h, w, 4), np.uint8); on = tmat >= 0
    out[on, 0] = (tmat[on]*16 + 8).astype(np.uint8); out[on, 1] = (np.clip(ttone[on], 0, 4)*40 + 20).astype(np.uint8); out[on, 2] = 128; out[on, 3] = 255; return out
def png_bytes(arr):
    b = io.BytesIO(); Image.fromarray(arr).save(b, 'PNG', optimize=True); return b.getvalue()
def pattern_of(root, spr):
    """the library's pattern value for a cell of today's run, hairstyle 0, as (values with every gap filled from the nearest
    value, the cell's middle, its feet line)"""
    R = os.path.join(root, 'assets/matchday/isometric'); man = json.load(open(os.path.join(R, 'E', f'players-{spr}.json'))); pat = np.array(Image.open(os.path.join(R, 'E', f'patterns-{spr}.png')).convert('RGBA'))
    rows = { (r[0], r[1]): r for r in man['rows'] if r[2] == 0 }; memo = {}
    def get(pose, frame, d):
        if (pose, frame, d) not in memo:
            _, _, _, y, cw, ch, feet = rows[(pose, frame)]; i = man['dirs'].index(d); c = pat[y:y + ch, i*cw:(i + 1)*cw]; on = c[..., 3] > 0; v = np.rint(c[..., 0]/60).astype(np.int32)
            if on.any(): _, (iy, ix) = ndimage.distance_transform_edt(~on, return_indices=True); v = v[iy, ix]
            else: v = np.zeros_like(v)
            memo[(pose, frame, d)] = (v, cw//2, feet)
        return memo[(pose, frame, d)]
    return get
def sheet_for(refdir, painted, spr, guard, patterns):
    cells = {}
    for stem in stems_of(refdir):
        p = os.path.join(painted, stem.replace('+', '_') + '-painted.png')
        got, _ = convert(refdir, stem, p, spr, guard=guard, raw=True)
        for key, ((tmat, ttone), feet) in got.items():
            if key[0] in ('stride', 'accel'): cells[key] = (template(tmat, ttone), (int(round(feet[0])), int(round(feet[1]))))
    want = [(p, f, d) for p, n in POSES for f in range(n) for d in DIRS]; missing = [k for k in want if k not in cells]; assert not missing, missing[:5]
    # one cell size for the sheet, every figure standing on the same point of its cell (the middle, `feet` down)
    half = max(max(fx, im.shape[1] - fx) for im, (fx, fy) in cells.values()); up = max(fy for im, (fx, fy) in cells.values()); down = max(im.shape[0] - fy for im, (fx, fy) in cells.values())
    cw, ch = 2*half, up + down; rows = [f'{p}|{f}' for p, n in POSES for f in range(n)]; sh = np.zeros((ch*len(rows), cw*len(DIRS), 4), np.uint8)
    for r, (p, f) in enumerate((p, f) for p, n in POSES for f in range(n)):
        for c, d in enumerate(DIRS):
            im, (fx, fy) = cells[(p, f, d)]; x = c*cw + half - fx; y = r*ch + up - fy
            v, lx, lfeet = patterns('run', f//2 if p == 'stride' else f, d); ys, xs = np.where((im[..., 3] > 0) & ((im[..., 0] >> 4) == SHIRT))     # the stride's frames 2k and 2k+1 stand over the run's frame k
            im[ys, xs, 2] = 128 + v[np.clip(ys - fy + lfeet, 0, v.shape[0] - 1), np.clip(xs - fx + lx, 0, v.shape[1] - 1)]
            sh[y:y + im.shape[0], x:x + im.shape[1]] = im
    return sh, { 'cw': cw, 'ch': ch, 'feet': up, 'rows': rows, 'dirs': DIRS }
def guard_patch(root, guard, spr):
    """the library cells the guard changed, hairstyle 0 and the keepers, packed one under another"""
    R = os.path.join(root, 'assets/matchday/isometric'); man = json.load(open(os.path.join(R, 'E', f'players-{spr}.json'))); dirs = man['dirs']; found = []
    for prefix, name, rows in (('', f'overrides-{spr}.png', man['rows']), ('gk|', f'overrides-keepers-{spr}.png', man['keepers']['rows'])):
        lib = np.array(Image.open(os.path.join(R, 'E', name)).convert('RGBA')); new = np.array(Image.open(os.path.join(guard, name)).convert('RGBA')); assert lib.shape == new.shape
        pat = np.array(Image.open(os.path.join(R, 'E', f'patterns-{spr}.png')).convert('RGBA')) if not prefix else None
        for pose, frame, hair, y, cw, ch, feet in rows:
            if hair != 0: continue
            for i, d in enumerate(dirs):
                a = lib[y:y + ch, i*cw:(i + 1)*cw]; b = new[y:y + ch, i*cw:(i + 1)*cw]
                if np.array_equal(a, b): continue
                b = b.copy(); b[b[..., 3] > 0, 2] = 128
                if pat is not None:                                                     # the cell's own pattern values, on its shirt
                    pc = pat[y:y + ch, i*cw:(i + 1)*cw]; z = (b[..., 3] > 0) & ((b[..., 0] >> 4) == SHIRT) & (pc[..., 3] > 0); b[z, 2] = 128 + np.rint(pc[z, 0]/60).astype(np.uint8)
                found.append((f'{prefix}{pose}|{frame}|0|{d}', b, feet))
    W = max([c.shape[1] for _, c, _ in found] or [1]); H = sum(c.shape[0] for _, c, _ in found) or 1; sh = np.zeros((H, W, 4), np.uint8); cells = {}; y = 0
    for key, c, feet in found: sh[y:y + c.shape[0], :c.shape[1]] = c; cells[key] = [0, y, c.shape[1], c.shape[0], feet]; y += c.shape[0]
    return sh, { 'cells': cells }
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:70], s.count(a)); s = s.replace(a, b)
    open(path, 'w').write(s)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--ref', required=True); ap.add_argument('--painted-b', required=True); ap.add_argument('--painted-c', required=True)
    ap.add_argument('--guard', required=True); ap.add_argument('--out', required=True); ap.add_argument('--name', default='soccer-manager-91-stage-r3.html'); a = ap.parse_args()
    assert not os.path.exists(a.out) or not os.listdir(a.out), '--out must be new or empty'; os.makedirs(a.out, exist_ok=True)
    arch = subprocess.run(['git', '-C', a.root, 'archive', 'HEAD'], check=True, capture_output=True).stdout; subprocess.run(['tar', '-x', '-C', a.out], input=arch, check=True)
    rd = os.path.join(a.out, 'research-r3'); os.makedirs(rd); data = { 'tones': 5, 'B': {}, 'C': {}, 'guard': {} }; stats = { 'png': {}, 'pixels': {}, 'cells': {} }
    for spr in (24, 16, 12):
        patterns = pattern_of(a.root, spr)
        for grp, painted, guard in (('B', a.painted_b, True), ('C', a.painted_c, False)):
            sh, idx = sheet_for(a.ref, painted, spr, guard, patterns); b = png_bytes(sh); name = f'research-{grp}-{spr}.png'; open(os.path.join(rd, name), 'wb').write(b)
            data[grp][spr] = dict(idx, png='data:image/png;base64,' + base64.b64encode(b).decode('ascii')); stats['png'][name] = len(b); stats['pixels'][name] = [sh.shape[1], sh.shape[0]]; stats['cells'][name] = len(idx['rows'])*len(DIRS)
        sh, idx = guard_patch(a.root, a.guard, spr); b = png_bytes(sh); name = f'guard-{spr}.png'; open(os.path.join(rd, name), 'wb').write(b)
        data['guard'][spr] = dict(idx, png='data:image/png;base64,' + base64.b64encode(b).decode('ascii')); stats['png'][name] = len(b); stats['pixels'][name] = [sh.shape[1], sh.shape[0]]; stats['cells'][name] = len(idx['cells'])
    json.dump(stats, open(os.path.join(rd, 'stats.json'), 'w'), indent=1)
    md = os.path.join(a.out, 'src/matchday')
    open(os.path.join(md, 'research-r3-data.js'), 'w').write("(function(root){ root.Matchday.researchR3Data = " + json.dumps(data, separators=(',', ':')) + "; })(typeof window!=='undefined'? window : globalThis);\n")
    open(os.path.join(md, 'research-r3.js'), 'w').write(open(os.path.join(HERE, 'research-r3.js')).read())
    edit(os.path.join(a.out, 'build.py'), [("'iso-assets.js', ", "'iso-assets.js', 'research-r3-data.js', 'research-r3.js', ")])
    # 1. the picture store asks the research module first (B and C only; A never reaches it)
    edit(os.path.join(md, 'iso-assets.js'), [("    const set = sheets[style] && sheets[style][spr]; if (!set) return null;\n    const pattern = kit.gk? 'plain' : (kit.pattern||'plain'); const hs = (variant.style||0);",
        "    const RS3 = MD.researchR3; if (RS3 && RS3.mode!=='A'){ const kv = RS3.dress(kit, variant); kit = kv[0]; variant = kv[1]; const rc = RS3.get(kit, variant, dir, pose, frame, spr, style); if (rc) return rc; if (pose==='stride' || pose==='accel') return null; }\n"
        "    const set = sheets[style] && sheets[style][spr]; if (!set) return null;\n    const pattern = kit.gk? 'plain' : (kit.pattern||'plain'); const hs = (variant.style||0);")])
    # 2. the run's pose and frame; 3. the fall-back to the library's run
    act = os.path.join(md, 'renderers/iso-actors.js')
    edit(act, [("    const runFrame = n => GAIT.frame(a, n);\n", "    const runFrame = n => GAIT.frame(a, n);\n    const RS3 = MD.researchR3; const r3 = RS3 && RS3.mode!=='A' && pl.role!=='GK'; if (r3) RS3.note(pl, a, t);\n"),
               ("    else if (mv==='jog' || mv==='run' || mv==='sprint'){ pose = 'run'; frame = runFrame(SP.POSES.run); }\n", "    else if (mv==='jog' || mv==='run' || mv==='sprint'){ pose = 'run'; frame = runFrame(SP.POSES.run); if (r3){ const q = RS3.runPose(pl, a); pose = q.pose; frame = q.frame; } }\n"),
               ("    else if (mv==='jog' || mv==='run' || mv==='sprint'){ pose = 'run'; frame = GAIT.frame(a, SP.POSES.run); }\n", "    else if (mv==='jog' || mv==='run' || mv==='sprint'){ pose = 'run'; frame = GAIT.frame(a, SP.POSES.run); const RS3 = MD.researchR3; if (RS3 && RS3.mode!=='A'){ const q = RS3.stridePose(a); pose = q.pose; frame = q.frame; } }\n"),
               ("    const frame = (pf.frame||0) % (SP.POSES[pose]||1);\n", "    const frame = (pf.frame||0) % (SP.POSES[pose] || (MD.researchR3 && MD.researchR3.POSES[pose]) || 1);\n"),
               ("    const sprite = (MD.isoAssets && MD.isoAssets.get(k, variant, a.dir, pose, frame, spr)) || SP.get(k, variant, a.dir, pose, frame, spr);\n",
                "    let sprite = MD.isoAssets && MD.isoAssets.get(k, variant, a.dir, pose, frame, spr);\n"
                "    if (!sprite && (pose==='stride' || pose==='accel')){ const f6 = Math.floor(frame*6/MD.researchR3.POSES[pose]) % 6; sprite = (MD.isoAssets && MD.isoAssets.get(k, variant, a.dir, 'run', f6, spr)) || SP.get(k, variant, a.dir, 'run', f6, spr); }\n"
                "    if (!sprite) sprite = SP.get(k, variant, a.dir, pose, frame, spr);\n")])
    # 4. the mark over a man making a sprint start (off unless asked for)
    edit(os.path.join(md, 'renderers/isometric.js'), [("      ctx.drawImage(sp, bx, by);\n      it.box = { x: bx, y: by, w: sp.width, h: sp.height };\n",
        "      ctx.drawImage(sp, bx, by);\n      if (it.pose==='accel' && MD.researchR3) MD.researchR3.drawn(it.key, info.nowMs || 0);\n      if (it.pose==='accel' && MD.researchR3 && MD.researchR3.mark){ const u = Math.max(2, Math.round(sp.spr/6)); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(it.sx - u, by - 2*u, 2*u, u); ctx.fillStyle = '#14161C'; ctx.fillRect(it.sx - u + 1, by - 2*u + 1, 2*u - 2, u - 2); ctx.fillStyle = '#F2C200'; ctx.fillRect(it.sx - u + 1, by - 2*u + 1, 2*u - 2, Math.max(1, u - 2)); }\n"
        "      it.box = { x: bx, y: by, w: sp.width, h: sp.height };\n")])
    edit(os.path.join(a.out, 'tools/foot-slip.js'), [("const loco = pf.pose === 'run' || pf.pose === 'walk' || pf.pose === 'runcheer';", "const loco = pf.pose === 'run' || pf.pose === 'walk' || pf.pose === 'runcheer' || pf.pose === 'stride' || pf.pose === 'accel';"),
        ("const g = sigOf(pf.pose, pf.frame % (SP.POSES[pf.pose] || 1));", "const g = sigOf(pf.pose, pf.frame % (SP.POSES[pf.pose] || (MD.researchR3 && MD.researchR3.POSES[pf.pose]) || 1));"),
        ("'iso-assets.js', ", "'iso-assets.js', 'research-r3.js', ")])
    # the phone probe opens the copy in the way asked for: ANIM=B node tools/phone-probe.js <the copy>
    edit(os.path.join(a.out, 'tools/phone-probe.js'), [("await page.goto(URL); await sleep(600);", "await page.goto(URL + (process.env.ANIM? '?anim=' + process.env.ANIM : '')); await sleep(600);"),
        ('return { stats: window.Matchday.ui.lastMeasure || null,', 'return { r3: window.Matchday.researchR3? { mode: window.Matchday.researchR3.mode, built: window.Matchday.researchR3.built, starts: window.Matchday.researchR3.counts.starts } : null, stats: window.Matchday.ui.lastMeasure || null,'), ('  const pass = done && !errors.length && over(34) <= 0.01*D.length;', "  if (res.r3) console.log('  research run: ' + res.r3.mode + '; research pictures made: ' + res.r3.built + '; sprint starts shown: ' + res.r3.starts);\n  const pass = done && !errors.length && over(34) <= 0.01*D.length;")])
    open(os.path.join(a.out, 'tools/foot-slip-r3.js'), 'w').write("// ANIM=B node tools/foot-slip-r3.js [the foot-slip tool's own options]: the foot-slip measure with the research run\nglobalThis.__sm91Research = process.env.ANIM || 'A'; require('./foot-slip.js');\n")
    subprocess.run([sys.executable, 'build.py'], cwd=a.out, check=True)
    os.replace(os.path.join(a.out, 'soccer-manager-91.html'), os.path.join(a.out, a.name)) if a.name != 'soccer-manager-91.html' else None
    print('built', os.path.join(a.out, a.name), os.path.getsize(os.path.join(a.out, a.name)), 'bytes;', json.dumps(stats['png']))
if __name__ == '__main__': main()
