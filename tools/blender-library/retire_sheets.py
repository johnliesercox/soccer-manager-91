#!/usr/bin/env python3
"""
The Blender library: take the superseded pictures out of the game's sheets, keep them, and put them back for a comparison.

  python3 tools/blender-library/retire_sheets.py                       move the retired poses' pictures out of the sheets
                                                                       into assets/matchday/archive/D
  python3 tools/blender-library/retire_sheets.py --compare <folder>    write the comparison library into <folder>: the
                                                                       game's sheets with the archive's pictures beside them
  python3 tools/blender-library/retire_sheets.py --check               the sheets hold no retired pose, the archive holds
                                                                       every one, and its file is the one recorded

Stage Q, Q-b1, the closeout (John, 13 December 2026): "Once the full set is complete, please remove genuinely superseded
and unused artwork from the normal build, whilst preserving the previous assets and checkpoints for historical comparisons.
Please retain our development comparison options where practical, without requiring the final commercial build to carry
unnecessary duplicate artwork."

The retired poses are build_sheets.py RETIRED: the run, the sprint start, the sprint, walking with the ball in the hands, a
long throw's run-up and the linesman's run, each replaced by a longer stride. Their pictures are read out of the sheets and
written, unchanged, to the archive's own sheets (the same layout and index as the game's, three sizes). Every picture that
stays is checked pixel for pixel against the sheet it came from, on the same feet line, as add_sheets.py checks an
addition; every picture that leaves is checked the same way against the archive. Nothing is rendered or converted here.

The comparison library is the two put together again by the same packing: the sheets a build made with
PREVIEW=compare python3 build.py carries, so that the development build's "Longer strides off" still shows the pictures of
the first two Q-b1 checkpoints. Its index is the game's with the archive's poses and its movement names (run: stride,
start: accel) back in. tools/blender-library/compare-index.js makes the same index without the pictures, for the tools and
tests that only need the names.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import iso_pack
import build_sheets as BUILD
import add_sheets as ADD
ARCHIVE = os.path.join(ROOT, 'assets/matchday/archive/D'); SHEETS = os.path.join(ROOT, 'assets/matchday/isometric/D')
pose_of = lambda key: key.split('|')[1] if key.startswith('gk|') else key.split('|')[0]
order = lambda counts: { p: counts[p] for p in sorted(counts, key=lambda p: (BUILD.ORDER.index(p) if p in BUILD.ORDER else len(BUILD.ORDER), p)) }

def same(sh, rows, cells, what):
    """every picture of cells is in the packed sheet sh, pixel for pixel, on the same feet line"""
    at = { r[0]: r for r in rows }
    for k, dirs in cells.items():
        _, y0, cw, ch, up, x0 = at[k]
        for c, d in enumerate(BUILD.DIRS):
            im, (fx, fy) = dirs[d]; x = x0 + c*cw + cw//2 - fx; yy = y0 + up - fy
            assert np.array_equal(sh[yy:yy + im.shape[0], x:x + im.shape[1]], im), f'{what}: {k} {d} changed'

def write(folder, spr, cells, meta):
    sh, rows, width, height, px = ADD.pack(cells); same(sh, rows, cells, folder)
    os.makedirs(folder, exist_ok=True); png = os.path.join(folder, f'blender-{spr}.png'); Image.fromarray(sh).save(png); said = iso_pack.pack(png); assert 'FAILED' not in said and 'more than' not in said, said
    back = np.array(Image.open(png).convert('RGBA')); assert np.array_equal(back, sh), 'the packed sheet does not read back as it was written'
    out = dict(meta); out['rows'] = rows; json.dump(out, open(os.path.join(folder, f'blender-{spr}.json'), 'w'), separators=(',', ':'))
    return { 'rows': len(rows), 'pictures': len(rows)*len(BUILD.DIRS), 'sheet': [int(width), int(height)], 'pngBytes': os.path.getsize(png), 'figurePixels': px, 'sha256': hashlib.sha256(open(png, 'rb').read()).hexdigest() }

def counts_of(cells):
    c = {}
    for k in cells: p = pose_of(k); c[p] = max(c.get(p, 0), int(k.split('|')[-2]) + 1)
    return c

def retire(a):
    report = { 'lock': BUILD.lock_id(), 'retired': BUILD.RETIRED, 'sizes': {}, 'archive': {} }
    for spr in (24, 16, 12):
        meta, cells = ADD.read_sheet(SHEETS, spr); assert meta['lock'] == report['lock']
        gone = { k: v for k, v in cells.items() if pose_of(k) in BUILD.RETIRED }; kept = { k: v for k, v in cells.items() if k not in gone }
        if not gone: raise SystemExit(f'the size {spr} sheet holds no retired pose: nothing to do')
        old = {}
        if os.path.exists(os.path.join(ARCHIVE, f'blender-{spr}.json')):
            _, old = ADD.read_sheet(ARCHIVE, spr); clash = [k for k in old if k in gone]; assert not clash, f'already in the archive: {clash[:4]}'
        arch = dict(old); arch.update(gone); ac = counts_of(arch); kc = counts_of(kept)
        for p, n in meta['poses'].items(): assert (kc.get(p) == n) != (ac.get(p) == n and p in BUILD.RETIRED), p
        officials = meta.get('officials', [])
        report['archive'][spr] = write(ARCHIVE, spr, arch, { 'what': "The Blender player library's archive (tools/blender-library/retire_sheets.py): the pictures the longer strides replaced at the closeout of Stage Q, Q-b1 (13 December 2026), as they were in the game's sheets, pixel for pixel. Not part of any normal build: build.py reads a style's own folder under assets/matchday/isometric, never this one.",
            'model': meta['model'], 'lock': meta['lock'], 'tones': meta['tones'], 'dirs': meta['dirs'], 'poses': order(ac), 'moves': { k: v for k, v in BUILD.MOVES.items() if v in ac }, 'officials': sorted(p for p in officials if p in ac), 'keeperHair': meta.get('keeperHair', True) })
        out = dict(meta); out['poses'] = order(kc); out['officials'] = sorted(p for p in officials if p in kc); out['moves'] = BUILD.moves(kc)
        report['sizes'][spr] = dict(write(SHEETS, spr, kept, out), retired=len(gone)*len(BUILD.DIRS), kept=len(kept)*len(BUILD.DIRS))
        print(spr, 'sheets', report['sizes'][spr], '| archive', report['archive'][spr])
    if a.report: json.dump(report, open(a.report, 'w'), indent=1)
    if a.reference:
        ref = os.path.join(ROOT, 'tools/reference/blender-library-sheets.json'); was = json.load(open(ref))
        json.dump(dict(was, lock=report['lock'], sizes={ k: dict(v) for k, v in report['sizes'].items() }, archive={ k: dict(v) for k, v in report['archive'].items() },
                       stageQb1Closeout="Stage Q, Q-b1, the closeout (13 December 2026): the full set of longer strides added by add_sheets.py (qtrot, qaccel, qcarry, qcarryjog, qthrowrun; the linesman's flagjog and flagqrun), and the pictures they replaced (stride, accel, sprint, carrywalk, throwrun, flagrun) moved out of the game's sheets into assets/matchday/archive/D by retire_sheets.py: every picture that stayed and every picture that left checked pixel for pixel"), open(ref, 'w'), indent=1)

def both(spr):
    meta, cells = ADD.read_sheet(SHEETS, spr); ameta, arch = ADD.read_sheet(ARCHIVE, spr); assert meta['lock'] == ameta['lock'] and not [k for k in arch if k in cells]
    allc = dict(cells); allc.update(arch); counts = counts_of(allc)
    out = dict(meta); out['poses'] = order(counts); out['officials'] = sorted(set(meta.get('officials', [])) | set(ameta.get('officials', []))); out['moves'] = dict(meta['moves'], **ameta['moves'])
    out['what'] = meta['what'] + " With the archive's pictures beside them (retire_sheets.py --compare): a comparison library, never part of a normal build."
    return allc, out

def compare(a):
    for spr in (24, 16, 12):
        allc, out = both(spr); r = write(a.compare, spr, allc, out); print(spr, 'comparison library', r)
    inh = os.path.join(a.compare, 'inherit')
    if not os.path.exists(inh): open(inh, 'w').write(open(os.path.join(SHEETS, 'inherit')).read())

def check(a):
    ref = json.load(open(os.path.join(ROOT, 'tools/reference/blender-library-sheets.json')))
    for spr in (24, 16, 12):
        meta = json.load(open(os.path.join(SHEETS, f'blender-{spr}.json'))); ameta = json.load(open(os.path.join(ARCHIVE, f'blender-{spr}.json')))
        assert not [p for p in meta['poses'] if p in BUILD.RETIRED], 'a retired pose is in the sheets'; assert sorted(ameta['poses']) == sorted(BUILD.RETIRED), 'the archive does not hold exactly the retired poses'
        sha = hashlib.sha256(open(os.path.join(ARCHIVE, f'blender-{spr}.png'), 'rb').read()).hexdigest(); assert sha == ref['archive'][str(spr)]['sha256'], f'the size {spr} archive sheet is not the one recorded'
    print('the sheets hold no retired pose; the archive holds', ', '.join(BUILD.RETIRED), 'and is the one recorded')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--compare', default=''); ap.add_argument('--check', action='store_true'); ap.add_argument('--report', default=''); ap.add_argument('--reference', action='store_true', help='also record the sheets and the archive in tools/reference/blender-library-sheets.json')
    a = ap.parse_args()
    if a.check: check(a)
    elif a.compare: compare(a)
    else: retire(a)
