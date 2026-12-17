import os
# Builds the single-file game: engine.js + src/matchday/*.js are inlined into ui.html.
# soccer-manager-91.html is the standalone file (open it from disk); index.html is the same game with the
# PWA links and is what GitHub Pages serves, alongside manifest.webmanifest, sw.js, the icons and worker/.
MATCHDAY_FILES = ['schema.js', 'capture.js', 'timeline.js', 'behaviour.js', 'trajectories.js', 'interactions.js', 'scene.js', 'playback.js', 'sprites.js',
                  'renderers/canvas2d.js', 'renderers/pixelart.js', 'renderers/wireframe.js',
                  'renderers/iso-projection.js', 'iso-sprites.js', 'iso-moves.js', 'iso-assets.js', 'renderers/iso-pitch.js', 'renderers/iso-stadium.js', 'renderers/iso-camera.js', 'renderers/iso-actors.js', 'renderers/isometric.js',
                  'audio.js', 'textmatch.js', 'matchday-ui.js']   # textmatch.js: the text match (Stage Q, Q-b5d)
eng = open('engine.js').read()
ui = open('ui.html').read()
parts = []
for f in MATCHDAY_FILES:
    path = os.path.join('src/matchday', f)
    if os.path.exists(path):
        parts.append(open(path).read())
    else:
        print('missing', path)
# isometric art assets inlined as data URIs. ISO_STYLES picks which styles ship and ISO_DEFAULT which one the plain Iso
# view draws: from 1.6.0 the release is E alone (`python3 build.py` with nothing set is the release build; the 1.5.0
# release was B, still made by ISO_STYLES=B). A style's `inherit` file names the style it falls back on for any file it
# lacks; when that parent is not in the build, only the files the child lacks are copied in, not the parent's whole set.
import base64, json
styles = [s for s in os.environ.get('ISO_STYLES', 'D').split(',') if s]   # D, the Blender player library, from 4 December 2026 (John: "Blender D2 should become the default player style for all subsequent development builds"); the painted library is ISO_STYLES=E
def asset_sets(library_dir=None):
    """The picture sets of every style in the build. library_dir: a folder whose blender-<size>.png and .json are read in
    place of the style's own (the comparison library of tools/blender-library/retire_sheets.py --compare, for PREVIEW=compare)."""
    assets = {}
    carried = {}   # a file already in the build under another style (D takes from E what E took from B): path -> its '@style/spr/field' reference
    for style in styles:
        base = os.path.join('assets/matchday/isometric', style)
        # a style folder may hold an `inherit` file naming another style: any file it lacks is taken from that style, and
        # when the parent ships in the same build the entry is a '@parent/spr/field' reference rather than a second copy
        def parent_of(st):
            f = os.path.join('assets/matchday/isometric', st, 'inherit')
            return open(f).read().strip() if os.path.exists(f) else None
        def find(name):
            st, seen = style, set()
            while st and st not in seen:
                p = os.path.join('assets/matchday/isometric', st, name)
                if os.path.exists(p): return p, (None if st == style else st)
                seen.add(st); st = parent_of(st)
            return None, None
        for spr in (24, 16, 12):
            man, mansrc = find('players-%d.json' % spr)
            if not man: continue
            def ref_or(path, src, field, make):
                if src and src in styles: return '@%s/%d/%s' % (src, spr, field)
                if path in carried: return carried[path]
                carried[path] = '@%s/%d/%s' % (style, spr, field); return make(path)
            datauri = lambda mime: (lambda path: 'data:%s;base64,' % mime + base64.b64encode(open(path, 'rb').read()).decode('ascii'))
            entry = { 'manifest': ref_or(man, mansrc, 'manifest', lambda p: json.load(open(p))) }   # one copy when the style it is taken from ships in the same build
            optional = { 'overrides': 'overrides', 'overrides-keepers': 'overridesKeepers', 'stand': 'stand' }   # painted cells and textures, same layout; absent = generated art
            # A style whose own library of player pictures is complete (its index says so) needs none of the painted players'
            # sheets: they are left out of the build unless the painted style is in the build as well, when they cost nothing
            # (a reference). So a build of the Blender style alone carries one set of player artwork, not two.
            libIdx, libIdxSrc = find('blender-%d.json' % spr); own_players = bool(libIdx) and libIdxSrc is None and bool(json.load(open(libIdx)).get('complete'))   # (find gives None as the source of a style's own file)
            for name in ('players', 'patterns', 'keepers', 'crowd', 'grass', 'overrides', 'overrides-keepers', 'stand'):
                png, src = find('%s-%d.png' % (name, spr))
                if not png: continue
                if own_players and name in ('players', 'patterns', 'keepers', 'overrides', 'overrides-keepers') and not (src and src in styles): continue
                entry[optional.get(name, name)] = ref_or(png, src, optional.get(name, name), datauri('image/png'))
            # a style's own library of player pictures (tools/blender-library/build_sheets.py): one sheet and its index
            lib, lsrc = find('blender-%d.png' % spr); libMeta, lmsrc = find('blender-%d.json' % spr)
            if library_dir and lib and lsrc is None: lib = os.path.join(library_dir, 'blender-%d.png' % spr); libMeta = os.path.join(library_dir, 'blender-%d.json' % spr); assert os.path.exists(lib) and os.path.exists(libMeta), 'no comparison library in %s: run tools/blender-library/retire_sheets.py --compare %s' % (library_dir, library_dir)
            if lib and libMeta and lsrc == lmsrc:
                entry['blender'] = ref_or(lib, lsrc, 'blender', datauri('image/png')); entry['blenderMeta'] = ref_or(libMeta, lmsrc, 'blenderMeta', lambda p: json.load(open(p)))
            standMeta, src = find('stand-%d.json' % spr)
            if 'stand' in entry and standMeta: entry['standMeta'] = ref_or(standMeta, src, 'standMeta', lambda p: json.load(open(p)))
            # painted stadium pieces (tools/iso_paint.py --piece): piece-<name>-<spr>.png or .webp plus its json
            pieces = {}
            goal_names = [n for e in (0, 1) for n in ['goal%ds' % e, 'goal%db' % e, 'goal%df' % e] + ['goal%db-%s%d' % (e, st, k) for st in ('bulge', 'settle') for k in range(3)]]   # the shadow on the grass, the back and front parts, the back net after a goal
            for name in ['near', 'left', 'right', 'boards', 'dugout'] + goal_names + ['cornerA', 'cornerB', 'cornerC', 'cornerD', 'endB', 'endD', 'pylonA', 'pylonB']:   # the corner fans, the tall stands' end walls behind two of them, the far corners' floodlights
                meta, msrc = find('piece-%s-%d.json' % (name, spr))
                if not meta: continue
                for ext, mime in (('webp', 'image/webp'), ('png', 'image/png')):
                    img, isrc = find('piece-%s-%d.%s' % (name, spr, ext))
                    if img:
                        if isrc and isrc in styles and msrc == isrc: pieces[name] = '@%s/%d/pieces/%s' % (isrc, spr, name)
                        elif (img, meta) in carried: pieces[name] = carried[(img, meta)]
                        else: carried[(img, meta)] = '@%s/%d/pieces/%s' % (style, spr, name); pieces[name] = { 'image': datauri(mime)(img), 'meta': json.load(open(meta)) }
                        break
            if pieces: entry['pieces'] = pieces
            assets['%s/%d' % (style, spr)] = entry
    return assets
assets = asset_sets()
asset_part = lambda sets: '(function(root){ root.Matchday.isoAssetData = ' + json.dumps(sets, separators=(',', ':')) + '; })(typeof window!==\'undefined\'? window : globalThis);'
if assets:
    parts.append(asset_part(assets))
# ISO_DEFAULT names the style the plain Iso view draws with: the first style in ISO_STYLES unless set (E for the release;
# a review build is ISO_STYLES=B,E ISO_DEFAULT=E, and the 1.5.0 look is ISO_STYLES=B)
default_style = os.environ.get('ISO_DEFAULT') or (styles[0] if styles else '')
if default_style:
    assert default_style in styles, 'ISO_DEFAULT must be one of ISO_STYLES'
    parts.append('(function(root){ root.Matchday.isoDefaultStyle = ' + json.dumps(default_style) + '; })(typeof window!==\'undefined\'? window : globalThis);')
md = '\n'.join(parts)
assert '/*ENGINE*/' in ui and '/*MATCHDAY*/' in ui, 'ui.html is missing the script slots'
whole = ui.replace('/*ENGINE*/', eng).replace('/*MATCHDAY*/', md)
# The customer game and the development files (Stage Q, Q-b5a, UI04; John, 16 December 2026: "Remove the entire Development Build
# section from the customer-facing game. However, please retain the development and testing functionality in a separate
# development-only build"; "Please ensure the customer game does not contain any accessible development tools and that the
# development build retains everything needed for Q-c"). The source marks every development tool (the Development build card,
# the review screens with their actions and functions, the frame-rate measuring screen, the test ping) between a comment reading
# DEV< and one reading >DEV. The customer game is the source with everything between each pair taken out; a development file is
# the source with only the marks taken out. The pairs never nest, and what is left must not name anything that was taken out:
# test-dev-split.js holds both files to that.
import re
DEV_OPEN, DEV_CLOSE = '/*DEV<*/', '/*>DEV*/'
marks = re.findall(re.escape(DEV_OPEN) + '|' + re.escape(DEV_CLOSE), whole)
assert marks and len(marks) % 2 == 0 and all(m == (DEV_OPEN if i % 2 == 0 else DEV_CLOSE) for i, m in enumerate(marks)), 'the DEV marks must come in pairs, opened then closed, never nested'
dev_out = whole.replace(DEV_OPEN, '').replace(DEV_CLOSE, '')                                   # a development file: everything
out = re.sub(re.escape(DEV_OPEN) + r'.*?' + re.escape(DEV_CLOSE), '', whole, flags=re.S)       # the customer game: no development tool
assert DEV_OPEN not in out and DEV_CLOSE not in out and DEV_OPEN not in dev_out and DEV_CLOSE not in dev_out
# Each file is written whole or not at all (Stage Q, Q-b5a, 16 December 2026): the text goes to a temporary file beside it, which then takes its place in
# one step. Three suites make the rules-on preview while they run, and so write these files again in the middle of a full regression that runs two suites at
# a time; a suite in the other lane must never read a file that is half written. The files are, byte for byte, what they were.
def put(name, text):
    tmp = '%s.tmp-%d' % (name, os.getpid())
    with open(tmp, 'w') as f: f.write(text)
    os.replace(tmp, name)
put('soccer-manager-91.html', out.replace('<!--SITE-->', ''))
site = out.replace('<!--SITE-->', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-192.png">')
put('index.html', site)
# The development file, made by every build: the game with its development tools, its own saved games, nothing sent anywhere (ui.html,
# PREVIEW_DEV). A file to open from disk, never deployed, and not committed. The suites and tools that use the development tools open it
# (harness.js, boot({ dev: true })); the bench for a real phone is made from it (tools/device-bench.js), since the measuring screen is in it.
dev_ver = re.search(r"const APP_VERSION = '([^']+)'", dev_out).group(1)
dev_file = dev_out.replace('<!--SITE-->', '').replace('<head>', "<head>\n<script>window.SM91_PREVIEW='dev';</script>", 1).replace("<title>Soccer Manager '91</title>", "<title>Soccer Manager '91 (development build)</title>", 1).replace("const APP_VERSION = '%s'" % dev_ver, "const APP_VERSION = '%s development build'" % dev_ver, 1)
assert dev_file.count("window.SM91_PREVIEW='dev'") == 1 and "development build'" in dev_file
put('soccer-manager-91-dev.html', dev_file)
# PREVIEW=subs python3 build.py also writes the Stage S playable preview (checkpoint S-c): the same game as soccer-manager-91.html with
# the substitution rules switched on for that file alone (SM91_PREVIEW, read by ui.html), its own saved games, nothing sent anywhere.
# It is a file to open from disk, never deployed, and is not committed.
if os.environ.get('PREVIEW') == 'subs':
    import re
    ver = re.search(r"const APP_VERSION = '([^']+)'", dev_out).group(1)
    prev = dev_out.replace('<!--SITE-->', '').replace('<head>', "<head>\n<script>window.SM91_PREVIEW='subs';</script>", 1).replace("<title>Soccer Manager '91</title>", "<title>Soccer Manager '91 (substitutions preview)</title>", 1).replace("const APP_VERSION = '%s'" % ver, "const APP_VERSION = '%s subs preview'" % ver, 1)
    put('soccer-manager-91-subs-preview.html', prev)
    print('preview: soccer-manager-91-subs-preview.html')
# PREVIEW=compare python3 build.py also writes the comparison build (Stage Q, Q-b1, the closeout; John, 13 December 2026: "Please
# retain our development comparison options where practical, without requiring the final commercial build to carry unnecessary
# duplicate artwork"): the same game with the comparison library (the game's player pictures and, beside them, the ones the
# longer strides replaced; tools/blender-library/retire_sheets.py --compare build/compare-library), so that its development
# card's "Longer strides off" and "Change stride timing" show the pictures of the first two Q-b1 checkpoints. Its own saved
# games, nothing sent anywhere; a file to open from disk, never deployed, and not committed.
if os.environ.get('PREVIEW') == 'compare':
    import re
    cmp_dir = os.environ.get('COMPARE_LIBRARY', 'build/compare-library')
    ver = re.search(r"const APP_VERSION = '([^']+)'", dev_out).group(1); normal = asset_part(assets); assert dev_out.count(normal) == 1
    prev = dev_out.replace(normal, asset_part(asset_sets(cmp_dir)), 1).replace('<!--SITE-->', '').replace('<head>', "<head>\n<script>window.SM91_PREVIEW='compare';</script>", 1).replace("<title>Soccer Manager '91</title>", "<title>Soccer Manager '91 (comparison build)</title>", 1).replace("const APP_VERSION = '%s'" % ver, "const APP_VERSION = '%s comparison build'" % ver, 1)
    put('soccer-manager-91-compare-preview.html', prev)
    print('comparison build: soccer-manager-91-compare-preview.html', len(prev), 'bytes')
print('development file: soccer-manager-91-dev.html', len(dev_file), 'bytes')
print(len(out), 'bytes, matchday modules:', len(MATCHDAY_FILES), 'asset sets:', ', '.join(assets.keys()) or 'none', '| Iso draws', default_style or 'the generated art')
