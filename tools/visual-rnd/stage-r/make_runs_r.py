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
  # round 2: whole sequences
  'bicycle:0': 'jumping up and leaning backwards, one knee lifted high, about to perform an overhead kick, no ball in the picture',
  'bicycle:1': 'in mid-air falling backwards, the body laid back almost level, one knee raised, the arms spread, no ball in the picture',
  'bicycle:3': 'landing on his back and shoulders on the ground after an overhead kick, the legs coming down, the arms spread',
  'diveheader:0': 'launching himself forward into a dive, the body leaning far forward, the arms reaching out',
  'diveheader:2': 'landing flat on his front on the ground after a diving header, the arms stretched forward',
}
POSE_R = {
  'stride': 'running at full stride',
  'accel': 'sprinting away from a standing start, low and leaning far forward, driving with short powerful steps',
  'cut': 'changing direction sharply at a run, one foot planted wide to the side, the body leaning away from it',
}
WORDS = { 1: 'one', 2: 'two', 4: 'four', 8: 'eight' }
def describe(frames):
    d = [FRAME.get(f) or POSE_R.get(f.split(':')[0]) or POSE[f.split(':')[0]] for f in frames]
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
def q3_prompt(g):
    """Qwen Image 3 pose transfer (John's addition of 2 December): picture 1 is the character, one of the benchmark's own paintings; picture 2 is Blender's
    colour render of the poses wanted"""
    cells = 'four rows of two cells' if g['wide'] else 'four rows of four cells'
    hair = ('the same ' if g['hair'] < 2 else 'but with ') + HAIR[g['hair']]      # there is no benchmark painting with the long hair, so that grid borrows the short-haired runner and asks for the hair in words
    return ('Image 1 is a sprite sheet of a footballer painted as detailed 16-bit pixel art. Image 2 is a sprite sheet of plain 3D renders: '
            f'a grid of {cells} with the same figure in every cell, each cell seen from a different direction in an isometric three-quarter view from above. '
            'Redraw image 2 exactly: keep its grid layout, every cell position, every pose, every limb, the direction each figure faces and the camera angle. '
            f'Paint every figure as the footballer of image 1 in the same pixel art style, with the same face, {hair}, the same kit and the same colours: '
            'red short-sleeved shirt with white collar and cuffs, blue shorts, yellow socks, black boots. Crisp dark outlines, strong cel shading, a limited palette. '
            'Plain flat light grey background, no ball, no shadow on the ground, no text, no logos.')
def run_q3(rec, tag, prefix_in, seed, done):
    """one run for every grid not yet painted; a grid in `done` is read back from Floyo's outputs so the sheet is whole. Each new picture is one paid call."""
    out = {}; finals = []; names = []; prompts = {}; W, H = rec['size']
    for i, (stem, g) in enumerate(rec['grids'].items()):
        prefix = f'sm91-{tag}-q3-' + stem.replace('+', '_'); names.append(prefix + '_00001_.png'); prompts[stem] = q3_prompt(g)
        if stem in done: out[f'R_{i}'] = { 'class_type': 'LoadImage', 'inputs': { 'image': f'(as-input)#outputs/{prefix}_00001_.png' } }; finals.append([f'R_{i}', 0]); continue
        who = f'(as-input)#outputs/sm91-{tag}-e0-run-1_run-2' + ('-h1' if g['hair'] == 1 else '') + '_00001_.png'
        out[f'I_{i}'] = { 'class_type': 'LoadImage', 'inputs': { 'image': who } }; out[f'J_{i}'] = { 'class_type': 'LoadImage', 'inputs': { 'image': f'{prefix_in}/{g["name"]}-c.png' } }
        out[f'Q_{i}'] = { 'class_type': 'QwenImage3Unified_floyo', 'inputs': { 'seed': seed, 'width': W, 'height': H, 'image1': [f'I_{i}', 0], 'image2': [f'J_{i}', 0], 'prompt': prompts[stem], 'watermark': False,
                          'image_size': 'custom', 'num_images': 1, 'prompt_extend': 1024, 'negative_prompt': NEG, 'prompt_extend_mode': 'direct' } }
        out[f'O_{i}'] = { 'class_type': 'SaveImage', 'inputs': { 'images': [f'Q_{i}', 0], 'filename_prefix': prefix } }; finals.append([f'Q_{i}', 0])
    return out, finals, names, prompts
NEG = 'blurry, photographic, realistic, smooth gradients, text, watermark, ball, shadow on the ground, extra limbs'
def g_e1(depth, line, prompt, prefix, seed):
    w = graph_q(depth, prompt, prefix, seed)
    w['129'] = { 'class_type': 'LoadImage', 'inputs': { 'image': line } }
    w['166'] = { 'class_type': 'ImageScale', 'inputs': { 'crop': 'center', 'image': ['129', 0], 'width': ['163', 0], 'height': ['163', 1], 'upscale_method': 'lanczos' } }
    w['153'] = { 'class_type': 'ControlNetApplyAdvanced', 'inputs': { 'vae': ['103', 0], 'image': ['166', 0], 'negative': ['152', 1], 'positive': ['152', 0], 'strength': 0.6, 'control_net': ['151', 0], 'end_percent': 0.8, 'start_percent': 0 } }
    w['110']['inputs']['positive'] = ['153', 0]; w['110']['inputs']['negative'] = ['153', 1]; return w
def edit_prompt2(g):
    """round 2: Qwen Image Edit asked for a thin outline and for nothing at all on the ground (round 1's painted a black shadow under every figure)"""
    return ('Redraw this sprite sheet as detailed 16-bit pixel art in the style of classic 1990s Amiga and SNES football games. Keep the grid layout, every cell position, '
            'every pose, every limb and the camera angle exactly as they are. It is the same footballer in every cell, seen from eight directions in an isometric three-quarter view from above: '
            f'{KIT}, {HAIR[g["hair"]]}, light skin, a clearly drawn face. Athletic build with natural proportions. A thin dark outline one pixel wide, strong cel shading with a lit side and a shadow side, '
            'a limited palette, no anti-aliasing blur, no gradients. The background is one plain flat light grey everywhere, also under and beside every figure: nothing is drawn on the ground, '
            'no cast shadow, no dark patch, no silhouette. No ball, no text, no logos.')
def dedupe(out):
    """two nodes that are the same node (same kind, same inputs) become one, and what read the second reads the first: a sequence's
    grids share their words, so its prompt is encoded once. A SaveImage is never merged."""
    while True:
        seen = {}; ren = {}
        for k, v in out.items():
            if v['class_type'] == 'SaveImage': continue
            key = json.dumps([v['class_type'], v['inputs']], sort_keys=True)
            if key in seen: ren[k] = seen[key]
            else: seen[key] = k
        if not ren: return
        for k in ren: del out[k]
        for v in out.values(): v['inputs'] = { n: ([ren.get(x[0], x[0]), x[1]] if isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) else x) for n, x in v['inputs'].items() }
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
def fixed(w, W, H, start=None):
    """the benchmark's graph with its size sums done beforehand. Its nodes 160 to 164 scale the picture to a megapixel, pass
    it through the VAE to find the size the model will use, and scale the control picture to that; for a picture that is
    already W by H with both a multiple of 8 and within a megapixel's rounding (864 by 1144 is: 869 by 1151, cut to 864 by
    1144) that comes back to the picture itself. So the picture goes straight in and the empty latent is W by H. The
    painting is the same; the graph is half the length."""
    assert W % 8 == 0 and H % 8 == 0
    for k in ('160', '162', '163', '164', '165', '166'): w.pop(k, None)
    w['152']['inputs']['image'] = ['129', 0] if '129' in w and start else ['128', 0]
    if '153' in w: w['153']['inputs']['image'] = ['129', 0]
    if start: w['161']['inputs']['pixels'] = ['128', 0]; w.pop('107', None)
    else: w.pop('161', None); w['107']['inputs'].update(width=W, height=H)
    return w
PER = ('LoadImage', 'CLIPTextEncode', 'TextEncodeQwenImageEditPlus', 'KSampler', 'SamplerCustom', 'SaveImage')
DROP = ('PreviewImage', 'ImageCompare', 'FloyoStickyNote')
def merge(graphs):
    """several one-picture graphs as one: a node that depends on no picture, prompt or seed is kept once"""
    out = {}; finals = []
    for gi, g in enumerate(graphs):
        g = { k: v for k, v in g.items() if v['class_type'] not in DROP }; own = {}
        def is_own(k):
            if k in own: return own[k]
            v = g[k]; fixed_text = v['class_type'] == 'CLIPTextEncode' and all(x.get(k) == v for x in graphs)      # the same words in every grid (the negative prompt): kept once
            own[k] = (v['class_type'] in PER and not fixed_text) or any(isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and x[0] in g and is_own(x[0]) for x in v['inputs'].values()); return own[k]
        name = lambda k: f'{k}_{gi}' if is_own(k) else k
        for k, v in g.items():
            v = copy.deepcopy(v); v['inputs'] = { a: ([name(b[0]), b[1]] if isinstance(b, list) and len(b) == 2 and isinstance(b[0], str) and b[0] in g else b) for a, b in v['inputs'].items() }
            if name(k) in out and not is_own(k): assert out[name(k)] == v, (k, 'shared node differs between grids')
            out[name(k)] = v
            if v['class_type'] == 'SaveImage': finals.append(v['inputs']['images'])
    return out, finals
def share_words(out):
    """the long positive prompts of a run differ in a few words: what they have in common at the start and at the end is
    held once (a StringConcatenate node with nothing joined to it) and joined to each prompt's own words, so the text the
    encoder reads is letter for letter the same and the graph is shorter"""
    slots = [(k, a) for k, v in out.items() for a in ('text', 'prompt') if v['class_type'] in ('CLIPTextEncode', 'TextEncodeQwenImageEditPlus', 'QwenImage3Unified_floyo') and isinstance(v['inputs'].get(a), str) and len(v['inputs'][a]) > 300]
    texts = [out[k]['inputs'][a] for k, a in slots]
    if len(texts) > 1 and len(set(texts)) == 1:      # every long text is the same text: it is held once
        out['PRE'] = { 'class_type': 'StringConcatenate', 'inputs': { 'string_a': texts[0], 'string_b': '', 'delimiter': '' } }
        for k, a_ in slots: out[k]['inputs'][a_] = ['PRE', 0]
        return
    if len(set(texts)) < 2: return
    pre = os.path.commonprefix(texts); suf = os.path.commonprefix([t[::-1] for t in texts])[::-1]
    if len(pre) < 150: pre = ''
    if len(suf) < 150: suf = ''
    sc = lambda x, y: { 'class_type': 'StringConcatenate', 'inputs': { 'string_a': x, 'string_b': y, 'delimiter': '' } }
    if pre: out['PRE'] = sc(pre, '')
    if suf: out['SUF'] = sc(suf, '')
    for k, a in slots:
        t = out[k]['inputs'][a]; mid = t[len(pre):len(t) - len(suf) if suf else len(t)]; cur = mid
        if pre: out['W' + k] = sc(['PRE', 0], mid); cur = ['W' + k, 0]
        if suf: out['X' + k] = sc(cur, ['SUF', 0]); cur = ['X' + k, 0]
        out[k]['inputs'][a] = cur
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
    ap.add_argument('--input-prefix', default='#inputs/soccer-manager/sm91-stage-a2')   # where John put round one's pictures; Stage R's files begin sm91-r
    ap.add_argument('--denoise', type=float, default=0.75)
    ap.add_argument('--across', type=int, default=4, help='paintings across the contact sheet; choose it so the last row is full, or the stitch stretches that row')
    ap.add_argument('--q3-done', default='', help='grids Qwen Image 3 has already painted (their stems, comma separated): read back, not paid for twice')
    ap.add_argument('--template', default=os.path.join(HERE, '..', '..', 'floyo', 'z-image-turbo-controlnet.template.json'))
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); rec = json.load(open(os.path.join(a.inputs, 'inputs.json'))); tag = rec['tag']; tpl = json.load(open(a.template)); runs = { 'tag': tag, 'seed': a.seed, 'input_prefix': a.input_prefix, 'padded': rec['size'], 'cands': {} }
    for c in a.cands.split(','):
        if c == 'q3':
            out, finals, names, prompts = run_q3(rec, tag, a.input_prefix, a.seed, set(filter(None, a.q3_done.split(','))))
            sheet(out, finals, f'sm91-sheet-{tag}-q3'); share_words(out); json.dump(out, open(os.path.join(a.out, f'run-{tag}-q3.json'), 'w'), separators=(',', ':'))
            runs['cands'][c] = { 'nodes': len(out), 'sheet': { 'prefix': f'sm91-sheet-{tag}-q3', 'grid': [4, (len(names) + 3)//4], 'names': names }, 'prompts': prompts, 'denoise': None, 'already_painted': sorted(a.q3_done.split(',')) }
            print(c, len(out), 'nodes'); continue
        graphs = []; names = []; prompts = {}
        for stem, g in rec['grids'].items():
            f = lambda k: f'{a.input_prefix}/{g["name"]}-{k}.png'; prefix = f'sm91-{tag}-{c}-' + stem.replace('+', '_'); p = edit_prompt(g) if c == 'qe' else edit_prompt2(g) if c == 'qb' else cn_prompt(g)
            W, H = rec['size']
            if c == 'e0': w = fixed(graph_q(f('d'), p, prefix, a.seed), W, H)
            elif c == 'e1': w = fixed(g_e1(f('d'), f('l'), p, prefix, a.seed), W, H)
            elif c == 'e2': w = fixed(graph_qi(f('d'), f('c'), p, prefix, a.seed, a.denoise), W, H, start=True)
            elif c == 'z': w = graph_z(tpl, f('d'), p, prefix, a.seed)
            elif c == 'qe': w = g_qe(f('c'), p, prefix, a.seed)
            elif c == 'qb': w = g_qe(f('c'), p, prefix, a.seed); w['K']['inputs']['steps'] = 4      # the tuning step's choice: the new words, four steps
            elif c == 'm': w = g_m(f('d'), p, prefix, a.seed)
            else: raise SystemExit('unknown candidate ' + c)
            graphs.append(w); names.append(prefix + '_00001_.png'); prompts[stem] = p
        out, finals = merge(graphs)
        if tag != 'r1':      # from round 2: same nodes merged (a sequence's grids share their words), and the sheet as wide as asked
            dedupe(out); assert all(x[0] in out for x in finals)
            if c in ('qe', 'qb'):      # every picture of a round is padded to one size, so every empty canvas the edit graph measures out is the same canvas: one is kept
                for k in [k for k in out if k.startswith(('Z_', 'E_')) and k not in ('Z_0', 'E_0')]: del out[k]
                for k, v in out.items():
                    if k.startswith('K_'): v['inputs']['latent_image'] = ['E_0', 0]
        sheet(out, finals, f'sm91-sheet-{tag}-{c}', across=a.across)
        if c not in ('e0', 'e1') or tag != 'r1': share_words(out)      # round 1's e0 and e1 were run on 2 December with their prompts written out in full
        json.dump(out, open(os.path.join(a.out, f'run-{tag}-{c}.json'), 'w'), separators=(',', ':'))
        runs['cands'][c] = { 'nodes': len(out), 'sheet': { 'prefix': f'sm91-sheet-{tag}-{c}', 'grid': [a.across, (len(names) + a.across - 1)//a.across], 'names': names }, 'prompts': prompts, 'denoise': a.denoise if c == 'e2' else None }
        print(c, len(out), 'nodes')
    json.dump(runs, open(os.path.join(a.out, 'runs.json'), 'w'), indent=1)
if __name__ == '__main__': main()
