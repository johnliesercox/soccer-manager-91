#!/usr/bin/env python3
"""
Stage R: the Floyo runs of a round. One run a candidate: every grid of the round in one graph (the models loaded once)
and a contact sheet of them, four across, cut back exactly by split_grid.py.
  python3 tools/visual-rnd/stage-r/make_runs_r.py --inputs <dir with inputs.json from prep_inputs_r.py> --out <dir> [--cands e0,e1,e2,z,qe,m] [--seed N]
Candidates (MATCHDAY-STAGE-R.md):
  e0  the benchmark, Option E as in the game: Qwen Image 2512, Lightning 8 steps, Fun ControlNet Union 2602, the depth map alone
  e1  the same with a second guide: our line picture through a second pass of the same ControlNet
  e2  the same started from Blender's colour render (image to image), the depth map still the control
  z   Z-Image Turbo with Fun ControlNet Union 2.1, the depth map
  qe  Qwen Image Edit 2511 (Lightning 4 steps) asked to redraw Blender's colour render
  m   MOSS-Image SFT with the community colour/depth control adapter, the depth map (flagged: see the manifest)
No estimator or preprocessor model is used by any of them: the control pictures are Blender's own.
Writes run-<tag>-<cand>.json and runs.json (prompts, seeds, files, the sheet's layout).
"""
import argparse, json, os, sys, copy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..')); sys.path.insert(0, os.path.join(HERE, '..', '..', 'floyo'))
from make_runs_rnd import graph_q, graph_qi, graph_z, HAIR, STYLE_CN
from make_runs import POSE, KIT
# what each new frame shows, in the painter's words. No ball is named as present: this painter adds one when it reads the word
FRAME = {
  'dribble:0': 'dribbling at a run, crouched forward with the head down over his feet, one foot drawn back behind him',
  'dribble:1': 'dribbling at a run, crouched forward with the head down, one foot pushed out in front to touch an imaginary ball, no ball in the picture',
  'walljump:0': 'standing upright in a defensive wall with both hands crossed low in front of him',
  'walljump:1': 'jumping straight up from a defensive wall, the body straight, both hands held in front of the chest',
  'throwin:0': 'taking a throw-in: both hands held together behind the head, the back arched, one foot in front of the other, no ball in the picture',
  'throwin:1': 'taking a throw-in: both arms stretched up above the forehead at the moment of release, no ball in the picture',
  'bicycle:2': 'in mid-air performing an overhead bicycle kick: the body lying level on its back in the air, one leg kicked straight up above him, the other bent, the arms spread, no ball in the picture',
  'diveheader:1': 'in mid-air in a diving header: the body flat and level, face down, the head thrust forward, the arms spread wide, the legs trailing behind, no ball in the picture',
}
WORDS = { 1: 'one', 2: 'two', 4: 'four', 8: 'eight' }
def describe(frames):
    d = [FRAME.get(f) or POSE[f.split(':')[0]] for f in frames]
    if len(d) == 1 or d[0] == d[1]: return d[0]
    return f'the top two rows {d[0]}, the bottom two rows {d[1]}'
def cn_prompt(g):
    n = 8*len(g['frames']); per = 2 if g['wide'] else 4; rows = n//per; who = 'goalkeeper' if g['gk'] else 'footballer'; gloves = ', wearing white goalkeeper gloves' if g['gk'] else ''
    return (f'Retro 16-bit video game sprite sheet of a {who}, {n} views of the same character arranged in a grid of {WORDS[rows]} rows of {WORDS[per]} on a plain flat light grey background. '
            f'Same character in every cell, {describe(g["frames"])}{gloves}, each cell seen from a different angle in an isometric three-quarter view from above. '
            f'Athletic build with natural proportions, {HAIR[g["hair"]]}, light skin, a clearly drawn face with eyes, nose and mouth. Kit: {KIT}. {STYLE_CN}')
def edit_prompt(g):
    who = 'goalkeeper' if g['gk'] else 'footballer'
    return ('Redraw this sprite sheet as detailed 16-bit pixel art in the style of classic 1990s Amiga and SNES football games. Keep the grid layout, every cell position, '
            f'every pose, every limb and the camera angle exactly as they are. It is the same {who} in every cell, seen from eight directions in an isometric three-quarter view from above: '
            f'{KIT}, {HAIR[g["hair"]]}, light skin, a clearly drawn face. Athletic build with natural proportions. Crisp dark outlines, strong cel shading with a lit side and a shadow side, '
            'a limited palette, no anti-aliasing blur, no gradients. Plain flat light grey background, no ball, no shadow on the ground, no text, no logos.')
NEG = 'blurry, photographic, realistic, smooth gradients, text, watermark, ball, shadow on the ground, extra limbs'
def g_e1(depth, line, prompt, prefix, seed):
    w = graph_q(depth, prompt, prefix, seed)
    w['129'] = { 'class_type': 'LoadImage', 'inputs': { 'image': line } }
    w['166'] = { 'class_type': 'ImageScale', 'inputs': { 'crop': 'center', 'image': ['129', 0], 'width': ['163', 0], 'height': ['163', 1], 'upscale_method': 'lanczos' } }
    w['153'] = { 'class_type': 'ControlNetApplyAdvanced', 'inputs': { 'vae': ['103', 0], 'image': ['166', 0], 'negative': ['152', 1], 'positive': ['152', 0], 'strength': 0.6, 'control_net': ['151', 0], 'end_percent': 0.8, 'start_percent': 0 } }
    w['110']['inputs']['positive'] = ['153', 0]; w['110']['inputs']['negative'] = ['153', 1]; return w
def g_qe(colour, prompt, prefix, seed):
    return {
      'U': { 'class_type': 'UNETLoader', 'inputs': { 'unet_name': 'qwen_image_edit_2511_bf16.safetensors', 'weight_dtype': 'default' } },
      'L': { 'class_type': 'LoraLoaderModelOnly', 'inputs': { 'model': ['U', 0], 'lora_name': 'Qwen-Image-Edit-2511-Lightning-4steps-V1.0-bf16.safetensors', 'strength_model': 1 } },
      'MS': { 'class_type': 'ModelSamplingAuraFlow', 'inputs': { 'model': ['L', 0], 'shift': 3 } },
      'CN': { 'class_type': 'CFGNorm', 'inputs': { 'model': ['MS', 0], 'pre_cfg': False, 'strength': 1 } },
      'V': { 'class_type': 'VAELoader', 'inputs': { 'vae_name': 'qwen_image_vae.safetensors' } },
      'C': { 'class_type': 'CLIPLoader', 'inputs': { 'type': 'qwen_image', 'device': 'default', 'clip_name': 'qwen_2.5_vl_7b_fp8_scaled.safetensors' } },
      'I': { 'class_type': 'LoadImage', 'inputs': { 'image': colour } },
      'S': { 'class_type': 'ImageScaleToTotalPixels', 'inputs': { 'image': ['I', 0], 'megapixels': 1, 'upscale_method': 'lanczos', 'resolution_steps': 16 } },
      'Z': { 'class_type': 'GetImageSize', 'inputs': { 'image': ['S', 0] } },
      'E': { 'class_type': 'EmptySD3LatentImage', 'inputs': { 'width': ['Z', 0], 'height': ['Z', 1], 'batch_size': 1 } },
      'P': { 'class_type': 'TextEncodeQwenImageEditPlus', 'inputs': { 'vae': ['V', 0], 'clip': ['C', 0], 'image1': ['S', 0], 'prompt': prompt } },
      'N': { 'class_type': 'TextEncodeQwenImageEditPlus', 'inputs': { 'vae': ['V', 0], 'clip': ['C', 0], 'image1': ['S', 0], 'prompt': NEG } },
      'PR': { 'class_type': 'FluxKontextMultiReferenceLatentMethod', 'inputs': { 'conditioning': ['P', 0], 'reference_latents_method': 'index_timestep_zero' } },
      'NR': { 'class_type': 'FluxKontextMultiReferenceLatentMethod', 'inputs': { 'conditioning': ['N', 0], 'reference_latents_method': 'index_timestep_zero' } },
      'K': { 'class_type': 'KSampler', 'inputs': { 'cfg': 1, 'seed': seed, 'model': ['CN', 0], 'steps': 8, 'denoise': 1, 'negative': ['NR', 0], 'positive': ['PR', 0], 'scheduler': 'simple', 'latent_image': ['E', 0], 'sampler_name': 'res_multistep' } },
      'D': { 'class_type': 'VAEDecode', 'inputs': { 'vae': ['V', 0], 'samples': ['K', 0] } },
      'O': { 'class_type': 'SaveImage', 'inputs': { 'images': ['D', 0], 'filename_prefix': prefix } },
    }
def g_m(depth, prompt, prefix, seed):
    # Floyo's workflow_gui8JJTC7uzUCATH (MOSS-Image: Depth-Guided Image Restyling) with its depth estimator taken out: our depth map goes straight in
    return {
      '1': { 'class_type': 'UNETLoader', 'inputs': { 'unet_name': 'moss_image_sft_int8_convrot.safetensors', 'weight_dtype': 'default' } },
      '49': { 'class_type': 'LoraLoaderModelOnly', 'inputs': { 'model': ['1', 0], 'lora_name': 'moss_image_color_depth_control-moss-image-depth-guided-fQOY28ya.safetensors', 'strength_model': 1 } },
      '16': { 'class_type': 'TemporalScoreRescaling', 'inputs': { 'model': ['49', 0], 'tsr_k': 0.95, 'tsr_sigma': 1 } },
      '36': { 'class_type': 'ModelSamplingAuraFlow', 'inputs': { 'model': ['16', 0], 'shift': 5, 'sampling': 'flow' } },
      '2': { 'class_type': 'SkipLayerGuidanceDiTSimple', 'inputs': { 'model': ['36', 0], 'end_percent': 1, 'double_layers': '', 'single_layers': '24', 'start_percent': 0 } },
      '3': { 'class_type': 'CLIPLoader', 'inputs': { 'type': 'moss_image', 'device': 'default', 'clip_name': 'qwen3.5_9b_int8_convrot.safetensors' } },
      '4': { 'class_type': 'VAELoader', 'inputs': { 'vae_name': 'flux2-vae_small.safetensors' } },
      '21': { 'class_type': 'SamplerER_SDE', 'inputs': { 'eta': 1, 's_noise': 1.05, 'max_stage': 3, 'solver_type': 'ER-SDE' } },
      '22': { 'class_type': 'BasicScheduler', 'inputs': { 'model': ['2', 0], 'steps': 25, 'denoise': 1, 'scheduler': 'simple' } },
      '5': { 'class_type': 'CLIPTextEncode', 'inputs': { 'clip': ['3', 0], 'text': prompt } },
      '6': { 'class_type': 'CLIPTextEncode', 'inputs': { 'clip': ['3', 0], 'text': NEG + ', bad anatomy' } },
      '55': { 'class_type': 'LoadImage', 'inputs': { 'image': depth } },
      '77': { 'class_type': 'ImageScaleToTotalPixels', 'inputs': { 'image': ['55', 0], 'megapixels': 1, 'upscale_method': 'lanczos', 'resolution_steps': 16 } },
      '61': { 'class_type': 'GetImageSize', 'inputs': { 'image': ['77', 0] } },
      '54': { 'class_type': 'EmptyLatentImage', 'inputs': { 'width': ['61', 0], 'height': ['61', 1], 'batch_size': 1 } },
      '53': { 'class_type': 'MOSSImageControl', 'inputs': { 'vae': ['4', 0], 'negative': ['6', 0], 'positive': ['5', 0], 'strength': 1, 'depth_map': ['77', 0], 'end_percent': 0.6, 'start_percent': 0 } },
      '20': { 'class_type': 'SamplerCustom', 'inputs': { 'cfg': 3, 'model': ['2', 0], 'sigmas': ['22', 0], 'sampler': ['21', 0], 'negative': ['53', 1], 'positive': ['53', 0], 'add_noise': True, 'noise_seed': seed, 'latent_image': ['54', 0] } },
      '9': { 'class_type': 'VAEDecode', 'inputs': { 'vae': ['4', 0], 'samples': ['20', 0] } },
      '85': { 'class_type': 'SaveImage', 'inputs': { 'images': ['9', 0], 'filename_prefix': prefix } },
    }
PER = ('LoadImage', 'CLIPTextEncode', 'TextEncodeQwenImageEditPlus', 'KSampler', 'SamplerCustom', 'SaveImage')
DROP = ('PreviewImage', 'ImageCompare', 'FloyoStickyNote')
def merge(graphs):
    """several one-picture graphs as one: a node that depends on no picture, prompt or seed is kept once"""
    out = {}; finals = []
    for gi, g in enumerate(graphs):
        g = { k: v for k, v in g.items() if v['class_type'] not in DROP }; own = {}
        def is_own(k):
            if k in own: return own[k]
            v = g[k]; own[k] = v['class_type'] in PER or any(isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and x[0] in g and is_own(x[0]) for x in v['inputs'].values()); return own[k]
        name = lambda k: f'{k}_{gi}' if is_own(k) else k
        for k, v in g.items():
            v = copy.deepcopy(v); v['inputs'] = { a: ([name(b[0]), b[1]] if isinstance(b, list) and len(b) == 2 and isinstance(b[0], str) and b[0] in g else b) for a, b in v['inputs'].items() }
            if name(k) in out and not is_own(k): assert out[name(k)] == v, (k, 'shared node differs between grids')
            out[name(k)] = v
            if v['class_type'] == 'SaveImage': finals.append(v['inputs']['images'])
    return out, finals
def sheet(out, finals, prefix, across=4):
    st = lambda a, b, d: { 'class_type': 'ImageStitch', 'inputs': { 'image1': a, 'image2': b, 'direction': d, 'match_image_size': True, 'spacing_width': 24, 'spacing_color': 'red' } }
    rows = []
    for r in range(0, len(finals), across):
        cur = finals[r]
        for j, f in enumerate(finals[r+1:r+across]): out[f'ROW{r}_{j}'] = st(cur, f, 'right'); cur = [f'ROW{r}_{j}', 0]
        rows.append(cur)
    cur = rows[0]
    for j, r in enumerate(rows[1:]): out[f'COL{j}'] = st(cur, r, 'down'); cur = [f'COL{j}', 0]
    out['SHEET'] = { 'class_type': 'SaveImage', 'inputs': { 'images': cur, 'filename_prefix': prefix } }
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--inputs', required=True); ap.add_argument('--out', required=True); ap.add_argument('--cands', default='e0,e1,e2,z,qe,m'); ap.add_argument('--seed', type=int, default=19910502)
    ap.add_argument('--input-prefix', default='#inputs/soccer-manager/sm91-stage-a2/sm91-stage-a2-floyo-inputs')   # the folder John already uploads to; Stage R's files begin sm91-r
    ap.add_argument('--denoise', type=float, default=0.75)
    ap.add_argument('--template', default=os.path.join(HERE, '..', '..', 'floyo', 'z-image-turbo-controlnet.template.json'))
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); rec = json.load(open(os.path.join(a.inputs, 'inputs.json'))); tag = rec['tag']; tpl = json.load(open(a.template)); runs = { 'tag': tag, 'seed': a.seed, 'input_prefix': a.input_prefix, 'padded': rec['size'], 'cands': {} }
    for c in a.cands.split(','):
        graphs = []; names = []; prompts = {}
        for stem, g in rec['grids'].items():
            f = lambda k: f'{a.input_prefix}/{g["name"]}-{k}.png'; prefix = f'sm91-{tag}-{c}-' + stem.replace('+', '_'); p = edit_prompt(g) if c == 'qe' else cn_prompt(g)
            if c == 'e0': w = graph_q(f('d'), p, prefix, a.seed)
            elif c == 'e1': w = g_e1(f('d'), f('l'), p, prefix, a.seed)
            elif c == 'e2': w = graph_qi(f('d'), f('c'), p, prefix, a.seed, a.denoise)
            elif c == 'z': w = graph_z(tpl, f('d'), p, prefix, a.seed)
            elif c == 'qe': w = g_qe(f('c'), p, prefix, a.seed)
            elif c == 'm': w = g_m(f('d'), p, prefix, a.seed)
            else: raise SystemExit('unknown candidate ' + c)
            graphs.append(w); names.append(prefix + '_00001_.png'); prompts[stem] = p
        out, finals = merge(graphs); sheet(out, finals, f'sm91-sheet-{tag}-{c}')
        json.dump(out, open(os.path.join(a.out, f'run-{tag}-{c}.json'), 'w'))
        runs['cands'][c] = { 'nodes': len(out), 'sheet': { 'prefix': f'sm91-sheet-{tag}-{c}', 'grid': [4, (len(names) + 3)//4], 'names': names }, 'prompts': prompts, 'denoise': a.denoise if c == 'e2' else None }
        print(c, len(out), 'nodes')
    json.dump(runs, open(os.path.join(a.out, 'runs.json'), 'w'), indent=1)
if __name__ == '__main__': main()
