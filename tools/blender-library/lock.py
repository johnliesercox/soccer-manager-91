#!/usr/bin/env python3
"""
The lock on the player model (D2). John approved D2 as the definitive player model on 3 December 2026 and asked that its
proportions, materials, lighting, hairstyles and clothing be locked so that every later animation looks the same.

  python3 tools/blender-library/lock.py --check [--refs <a folder render.sh wrote>]
  python3 tools/blender-library/lock.py --write --refs <a folder render.sh wrote>      (only with John's approval)

The lock (model-d2.lock.json) holds three things:

  files       a fingerprint of each script that decides what a player looks like: the figure and its lighting
              (tools/visual-rnd/blender_figure.py), the conversion to the game's pixels (blender_sheet_r.py and the tone
              steps and outline it takes from tools/iso_paint.py), and the render command with its settings (render.sh).
              test-blender-library.js fails if any of them changes, so a change cannot slip in unnoticed.
  reference   a fingerprint of the finished pixels, at the largest size, of five rows of eight pictures: standing in each
              hairstyle, a goalkeeper standing, and the first frame of the run. --check --refs renders nothing itself: it
              converts the given renders and compares. A script may have to be edited for a later animation (a prop, an
              option); the edit is acceptable only if these pictures come out pixel for pixel the same, which is what
              "the model has not changed" means. Then, and only then, the files' fingerprints are written again.
  settings    the same facts in words, for a person: what was approved, and the versions of the software used.

--write never runs as part of anything else.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'visual-rnd', 'stage-r')); sys.path.insert(0, os.path.join(ROOT, 'tools'))
LOCK = os.path.join(HERE, 'model-d2.lock.json')
FILES = ['tools/visual-rnd/blender_figure.py', 'tools/visual-rnd/stage-r/blender_sheet_r.py', 'tools/iso_paint.py', 'tools/blender-library/render.sh']
REFERENCE = [('idle-0', 'idle', 0), ('idle-0-h1', 'idle', 0), ('idle-0-h2', 'idle', 0), ('idle-0-gk', 'idle', 0), ('stride-0+stride-1', 'stride', 0)]
DIRS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
sha = lambda b: hashlib.sha256(b).hexdigest()
def files_now(): return { f: sha(open(os.path.join(ROOT, f), 'rb').read()) for f in FILES }
def reference_now(refs):
    import blender_sheet_r as BS
    out = {}
    for stem, pose, frame in REFERENCE:
        got, _ = BS.convert_blender(refs, stem, 24); h = hashlib.sha256()
        for d in DIRS:
            tmat, ttone, tpat, feet = got[(pose, frame, d)]; im = BS.template(tmat, ttone, tpat); h.update(np.array(im.shape, np.int32).tobytes()); h.update(np.ascontiguousarray(im).tobytes())
        out[stem] = h.hexdigest()
    return out
def versions():
    import PIL, scipy
    v = { 'python': sys.version.split()[0], 'numpy': np.__version__, 'pillow': PIL.__version__, 'scipy': scipy.__version__ }
    return v
SETTINGS = {
    'approved': "John, 4 December 2026, on the heel: 'I'm happy to authorise the necessary modification to the locked D2 model and the re-rendering of Checkpoint 1. Once corrected, please update the model lock and its documentation so that all subsequent animations use the revised figure. No other changes to the player model are required.' John, 3 December 2026: 'I'm happy to approve D2 as our definitive player model for the new Blender animation library. Please lock in the proportions, materials, lighting, hairstyles and clothing so that all subsequent animations maintain a consistent appearance.'",
    'figure': "blender_figure.py --model d2 (build_figure_d with slim=True): the game's own skeleton (tools/visual-rnd/stage-r/joints-r.json), head radius 0.19 m, yoke, shoulders, sleeves and cuffs 0.84 of option D's, chest 0.93, sleeve to 0.42 of the upper arm; three hairstyles (hair_d); a goalkeeper is the same figure with gloves; boots with a toe and, from 4 December 2026 (John: 'please add a heel to the football boots so that they are visible when viewing players from behind'), a heel cup behind the foot joint",
    'materials': "flat colours a material (skin, hair, shirt, trim, shorts, socks, boots, gloves, eyes, card), no textures; the kit's colours are put on by the game, so one picture serves every club",
    'lighting': "one sun of strength 4.4 and a sky of 0.3 (--sun 4.4 --sky 0.3), Cycles at 6 samples (--samples 6), cells grown to fit a pose (--fit), 108 pixels a metre before conversion",
    'conversion': "blender_sheet_r.convert_blender: the material from the material pass, five tones through one fixed gain a material (GAINS), one pixel an eye when at least two fifths of it shows, creases two tones darker where one part stands 0.1 m in front of another, the shirt pattern read from the figure's own pattern pass, the game's one-pixel outline",
    'software': "bpy 5.0.1 (Blender as a Python module) under Python 3.11.18 for rendering; Python 3 with numpy 2.5.3, Pillow 12.3.0 and scipy 1.18.1 for conversion; Node 22 for the game's tools",
}
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--check', action='store_true'); ap.add_argument('--write', action='store_true'); ap.add_argument('--refs', default=''); ap.add_argument('--why', default='', help='with --write: what changed and who approved it (kept in the lock\'s history)'); a = ap.parse_args()
    if a.write:
        assert a.refs, '--write needs --refs: the lock is on the pictures as well as on the scripts'
        files = files_now(); ref = reference_now(a.refs); ident = sha(json.dumps([files, ref], sort_keys=True).encode())[:12]
        old = json.load(open(LOCK)) if os.path.exists(LOCK) else None; history = (old.get('history') or [{ 'id': old['id'], 'why': 'the first lock: D2 as John approved it on 3 December 2026' }]) if old else []
        if not old or old['id'] != ident: assert a.why or not old, '--write of a changed lock needs --why'; history = history + [{ 'id': ident, 'why': a.why or 'the first lock' }]
        json.dump({ 'model': 'd2', 'id': ident, 'settings': SETTINGS, 'conversionVersions': versions(), 'files': files, 'reference': ref, 'history': history }, open(LOCK, 'w'), indent=1); print('locked', ident); return
    lock = json.load(open(LOCK)); bad = 0
    for f, h in files_now().items():
        if lock['files'].get(f) != h: print('CHANGED', f); bad += 1
    if a.refs:
        for stem, h in reference_now(a.refs).items():
            if lock['reference'].get(stem) != h: print('THE PICTURES DIFFER', stem); bad += 1
    print('lock', lock['id'], 'holds' if not bad else 'DOES NOT HOLD', '(scripts' + (' and pictures)' if a.refs else ' only: give --refs to compare the pictures)')); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
