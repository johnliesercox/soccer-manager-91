#!/usr/bin/env python3
"""
Stage R, round 4: the playable four-way preview. Builds a SCRATCH COPY of the game with a switch on the match screen:
  A  the game as it is on the branch          B  the new run and sprint start, painted (rounds 1 to 3)
  C  the same from the first Blender figure   D  the same from the enhanced Blender figure of round 4
  python3 tools/visual-rnd/stage-r/preview_r4.py --root <this checkout> --ref <round 2 Blender references>
      --painted-b <the benchmark's round 2 paintings> --painted-c <the round 2 Blender colour renders, named as paintings>
      --ref-d <the round 4 references: blender_figure.py --model d on frames-round4.json>
      --out <a scratch dir, made new> [--name soccer-manager-91-...html] [--worktree]
Nothing is written inside --root: the copy is `git archive HEAD` of it (or, with --worktree, its tracked files as they
stand on disk), unpacked in --out, and the art library in the copy is left as it is. The research pictures go to
--out/research-r4/ and reach the build as their own data file:
  research-<B|C>-<24|16|12>.png   the stride (12 frames) and the sprint start (6), 8 headings, one hairstyle, made by the
                                  paint converter's steps (match_size_r.convert). Blue is 128 + the shirt-pattern value,
                                  borrowed from the library's own layer for the matching frame of today's run
  research-D-<24|16|12>.png       the same two animations from the enhanced figure, made by blender_sheet_r.convert_blender:
                                  a row for each of the three hairstyles and one for a goalkeeper; blue is 128 + the
                                  pattern value from the figure's own pattern pass
  stats.json                      sizes of all of it
The game's code in the copy gets four small edits (each asserted, so a change in the game stops this tool instead of
building something else): the picture store asks the research module first; the run's pose and frame come from it in B,
C and D; a picture it cannot supply falls back to the library's run; a mark can be drawn over a man making a sprint
start. tools/foot-slip.js and tools/phone-probe.js in the copy are taught about the research run so they can measure it.
"""
import argparse, base64, io, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from match_size_r import convert
import blender_sheet_r as BS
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
            _, _, _, y, cw, ch, feet = rows[(pose, frame)]; i = man['dirs'].index(d); c = pat[y:y + ch, i*cw:(i + 1)*cw]; on = c[..., 3] > 0; v = np.rint(c[..., 0]/man.get('patternScale', 60)).astype(np.int32)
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
def sheet_d(refdir, spr):
    """the enhanced figure's sheet: rows pose|frame|hairstyle for the three hairstyles and gk|pose|frame for a goalkeeper"""
    cells = {}; rows = []
    for suffix, tag in (('', 0), ('-h1', 1), ('-h2', 2), ('-gk', 'gk')):
        for pose, n in POSES:
            for i in range(0, n, 2):
                got, _ = BS.convert_blender(refdir, f'{pose}-{i}+{pose}-{i + 1}{suffix}', spr)
                for (p, f, d), v in got.items(): cells[((p, f, tag), 0, d)] = v
            rows += [((pose, f, tag), 0) for f in range(n)]
    sh, idx = BS.sheet({ (k[0], k[1], k[2]): v for k, v in cells.items() }, rows, DIRS)
    idx['rows'] = [(f'gk|{p}|{f}' if tag == 'gk' else f'{p}|{f}|{tag}') for (p, f, tag), _ in rows]; return sh, idx
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:70], s.count(a)); s = s.replace(a, b)
    open(path, 'w').write(s)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--ref', default=''); ap.add_argument('--painted-b', default=''); ap.add_argument('--painted-c', default='')
    ap.add_argument('--ref-d', required=True); ap.add_argument('--out', required=True); ap.add_argument('--name', default='soccer-manager-91-stage-r4.html'); ap.add_argument('--worktree', action='store_true')
    ap.add_argument('--ref-d2', default='', help='a second set of round 4 style references (blender_figure.py --model d2): the preview then offers A, D and D2 only, for the proportions question of 3 December 2026, and --ref, --painted-b and --painted-c are not read')
    a = ap.parse_args()
    assert not os.path.exists(a.out) or not os.listdir(a.out), '--out must be new or empty'; os.makedirs(a.out, exist_ok=True)
    if a.worktree:
        files = subprocess.run(['git', '-C', a.root, 'ls-files', '-z'], check=True, capture_output=True).stdout; subprocess.run(['tar', '-C', a.root, '--null', '-T', '-', '-cf', '-'], input=files, check=True, stdout=open(os.path.join(a.out, '.src.tar'), 'wb'))
        subprocess.run(['tar', '-x', '-C', a.out, '-f', os.path.join(a.out, '.src.tar')], check=True); os.remove(os.path.join(a.out, '.src.tar'))
    else:
        arch = subprocess.run(['git', '-C', a.root, 'archive', 'HEAD'], check=True, capture_output=True).stdout; subprocess.run(['tar', '-x', '-C', a.out], input=arch, check=True)
    rd = os.path.join(a.out, 'research-r4'); os.makedirs(rd); data = { 'tones': 5, 'B': {}, 'C': {}, 'D': {} }; stats = { 'png': {}, 'pixels': {}, 'cells': {} }
    for spr in (24, 16, 12):
        patterns = pattern_of(a.root, spr)
        for grp, painted, guard in ((('B', a.painted_b, True), ('C', a.painted_c, False)) if not a.ref_d2 else ()):
            sh, idx = sheet_for(a.ref, painted, spr, guard, patterns); b = png_bytes(sh); name = f'research-{grp}-{spr}.png'; open(os.path.join(rd, name), 'wb').write(b)
            data[grp][spr] = dict(idx, png='data:image/png;base64,' + base64.b64encode(b).decode('ascii')); stats['png'][name] = len(b); stats['pixels'][name] = [sh.shape[1], sh.shape[0]]; stats['cells'][name] = len(idx['rows'])*len(DIRS)
        sh, idx = sheet_d(a.ref_d, spr); b = png_bytes(sh); name = f'research-D-{spr}.png'; open(os.path.join(rd, name), 'wb').write(b)
        if a.ref_d2:
            sh2, idx2 = sheet_d(a.ref_d2, spr); b2 = png_bytes(sh2); name2 = f'research-D2-{spr}.png'; open(os.path.join(rd, name2), 'wb').write(b2)
            data.setdefault('D2', {})[spr] = dict(idx2, png='data:image/png;base64,' + base64.b64encode(b2).decode('ascii')); stats['png'][name2] = len(b2); stats['pixels'][name2] = [sh2.shape[1], sh2.shape[0]]; stats['cells'][name2] = len(idx2['rows'])*len(DIRS)
        data['D'][spr] = dict(idx, png='data:image/png;base64,' + base64.b64encode(b).decode('ascii')); stats['png'][name] = len(b); stats['pixels'][name] = [sh.shape[1], sh.shape[0]]; stats['cells'][name] = len(idx['rows'])*len(DIRS)
    if a.ref_d2:
        del data['B'], data['C']; data['modes'] = ['A', 'D', 'D2']; data['full'] = ['D', 'D2']
        data['says'] = { 'A': 'A: the painted library', 'D': 'D: as shown in round 4', 'D2': 'D2: slimmer shoulders, sleeves, chest' }
    json.dump(stats, open(os.path.join(rd, 'stats.json'), 'w'), indent=1)
    md = os.path.join(a.out, 'src/matchday')
    open(os.path.join(md, 'research-r4-data.js'), 'w').write("(function(root){ root.Matchday.researchR3Data = " + json.dumps(data, separators=(',', ':')) + "; })(typeof window!=='undefined'? window : globalThis);\n")
    open(os.path.join(md, 'research-r4.js'), 'w').write(open(os.path.join(HERE, 'research-r4.js')).read())
    edit(os.path.join(a.out, 'build.py'), [("'iso-assets.js', ", "'iso-assets.js', 'research-r4-data.js', 'research-r4.js', ")])
    # 1. the picture store asks the research module first (B and C only; A never reaches it)
    edit(os.path.join(md, 'iso-assets.js'), [("    const set = sheets[style] && sheets[style][spr]; if (!set) return null;\n    const pattern = kit.gk? 'plain' : (kit.pattern||'plain'); const hs = (variant.style||0);",
        "    const RS3 = MD.researchR3; if (RS3 && RS3.mode!=='A'){ const kv = RS3.dress(kit, variant); kit = kv[0]; variant = kv[1]; const rc = RS3.get(kit, variant, dir, pose, frame, spr, style); if (rc) return rc; if (pose==='stride' || pose==='accel') return null; }\n"
        "    const set = sheets[style] && sheets[style][spr]; if (!set) return null;\n    const pattern = kit.gk? 'plain' : (kit.pattern||'plain'); const hs = (variant.style||0);")])
    # 2. the run's pose and frame; 3. the fall-back to the library's run
    act = os.path.join(md, 'renderers/iso-actors.js')
    edit(act, [("    const runFrame = n => GAIT.frame(a, n);\n", "    const runFrame = n => GAIT.frame(a, n);\n    const RS3 = MD.researchR3; const r3 = RS3 && RS3.mode!=='A' && (pl.role!=='GK' || RS3.full()); if (r3) RS3.note(pl, a, t);\n"),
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
        ("'iso-assets.js', ", "'iso-assets.js', 'research-r4.js', ")])
    # the phone probe opens the copy in the way asked for: ANIM=B node tools/phone-probe.js <the copy>
    edit(os.path.join(a.out, 'tools/phone-probe.js'), [("await page.goto(URL); await sleep(600);", "await page.goto(URL + (process.env.ANIM? '?anim=' + process.env.ANIM : '')); await sleep(600);"),
        ('return { stats: window.Matchday.ui.lastMeasure || null,', 'return { r3: window.Matchday.researchR3? { mode: window.Matchday.researchR3.mode, built: window.Matchday.researchR3.built, starts: window.Matchday.researchR3.counts.starts } : null, stats: window.Matchday.ui.lastMeasure || null,'), ('  const pass = done && !errors.length && over(34) <= 0.01*D.length;', "  if (res.r3) console.log('  research run: ' + res.r3.mode + '; research pictures made: ' + res.r3.built + '; sprint starts shown: ' + res.r3.starts);\n  const pass = done && !errors.length && over(34) <= 0.01*D.length;")])
    open(os.path.join(a.out, 'tools/foot-slip-r3.js'), 'w').write("// ANIM=B node tools/foot-slip-r3.js [the foot-slip tool's own options]: the foot-slip measure with the research run\nglobalThis.__sm91Research = process.env.ANIM || 'A'; require('./foot-slip.js');\n")
    subprocess.run([sys.executable, 'build.py'], cwd=a.out, check=True)
    os.replace(os.path.join(a.out, 'soccer-manager-91.html'), os.path.join(a.out, a.name)) if a.name != 'soccer-manager-91.html' else None
    print('built', os.path.join(a.out, a.name), os.path.getsize(os.path.join(a.out, a.name)), 'bytes;', json.dumps(stats['png']))
if __name__ == '__main__': main()
