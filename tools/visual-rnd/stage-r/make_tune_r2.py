#!/usr/bin/env python3
"""
Stage R, round 2, the tuning step John approved on 2 December (17:17): one grid, five paintings and their sheet in one run.
  the benchmark started from Blender's colour render at three strengths (round 1 tried 0.75 only): t60, t85, t92
  Qwen Image Edit 2511 asked again without its shadow and its heavy outline: qa (eight steps, as round 1), qb (four steps,
  the number its Lightning adapter is made for)
  python3 tools/visual-rnd/stage-r/make_tune_r2.py --inputs <dir with inputs.json> --out <dir> [--grid run-1+run-2]
"""
import argparse, copy, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..'))
import make_runs_r as M
from make_runs_rnd import graph_qi, HAIR
def edit_prompt2(g):
    return ('Redraw this sprite sheet as detailed 16-bit pixel art in the style of classic 1990s Amiga and SNES football games. Keep the grid layout, every cell position, '
            'every pose, every limb and the camera angle exactly as they are. It is the same footballer in every cell, seen from eight directions in an isometric three-quarter view from above: '
            f'{M.KIT}, {HAIR[g["hair"]]}, light skin, a clearly drawn face. Athletic build with natural proportions. A thin dark outline one pixel wide, strong cel shading with a lit side and a shadow side, '
            'a limited palette, no anti-aliasing blur, no gradients. The background is one plain flat light grey everywhere, also under and beside every figure: nothing is drawn on the ground, '
            'no cast shadow, no dark patch, no silhouette. No ball, no text, no logos.')
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--inputs', required=True); ap.add_argument('--out', required=True); ap.add_argument('--grid', default='run-1+run-2'); ap.add_argument('--seed', type=int, default=19910502)
    ap.add_argument('--input-prefix', default='#inputs/soccer-manager/sm91-stage-a2')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); rec = json.load(open(os.path.join(a.inputs, 'inputs.json'))); tag = rec['tag']; g = rec['grids'][a.grid]; W, H = rec['size']
    f = lambda k: f'{a.input_prefix}/{g["name"]}-{k}.png'; st = a.grid.replace('+', '_'); graphs = []; names = []; what = {}
    for name, dn in (('t60', 0.60), ('t85', 0.85), ('t92', 0.92)):
        prefix = f'sm91-{tag}-{name}-{st}'; graphs.append(M.fixed(graph_qi(f('d'), f('c'), M.cn_prompt(g), prefix, a.seed, dn), W, H, start=True)); names.append(prefix + '_00001_.png'); what[name] = { 'route': 'e2', 'denoise': dn, 'prompt': M.cn_prompt(g) }
    for name, steps in (('qa', 8), ('qb', 4)):
        prefix = f'sm91-{tag}-{name}-{st}'; w = M.g_qe(f('c'), edit_prompt2(g), prefix, a.seed); w['K']['inputs']['steps'] = steps; graphs.append(w); names.append(prefix + '_00001_.png'); what[name] = { 'route': 'qe', 'steps': steps, 'prompt': edit_prompt2(g) }
    # two families of nodes share no name, so they merge as they are: the e2 graphs first, then the edit graphs
    outA, finA = M.merge(graphs[:3]); outB, finB = M.merge(graphs[3:]); clash = set(outA) & set(outB); assert not clash, clash
    out = { **outA, **{ (k if not k[-1].isdigit() or '_' not in k else k.rsplit('_', 1)[0] + '_' + str(int(k.rsplit('_', 1)[1]) + 3)): v for k, v in outB.items() } }
    ren = { k: (k.rsplit('_', 1)[0] + '_' + str(int(k.rsplit('_', 1)[1]) + 3)) for k in outB if '_' in k and k.rsplit('_', 1)[1].isdigit() }
    for k, v in out.items():
        if k in outA: continue
        v['inputs'] = { n: ([ren.get(x[0], x[0]), x[1]] if isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) else x) for n, x in v['inputs'].items() }
    finals = finA + [[ren.get(x[0], x[0]), x[1]] for x in finB]; M.sheet(out, finals, f'sm91-sheet-{tag}-tune', across=5)
    json.dump(out, open(os.path.join(a.out, f'run-{tag}-tune.json'), 'w'), separators=(',', ':'))
    json.dump({ 'tag': tag, 'grid': a.grid, 'seed': a.seed, 'sheet': { 'prefix': f'sm91-sheet-{tag}-tune', 'grid': [5, 1], 'names': names }, 'trials': what }, open(os.path.join(a.out, 'tune.json'), 'w'), indent=1)
    print(len(out), 'nodes;', names)
if __name__ == '__main__': main()
