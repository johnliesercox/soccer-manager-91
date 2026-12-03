#!/usr/bin/env python3
"""
The Blender player library: a playable review preview that carries both styles of player art.

  python3 tools/blender-library/preview.py --out <a scratch dir, made new> [--root <this checkout>]
                                           [--name soccer-manager-91-...html] [--says "what the Blender style holds so far"]

Builds a SCRATCH COPY of the game (the checkout's files as they stand, tracked and new) with ISO_STYLES=E,D and
ISO_DEFAULT=E, so the plain match view draws the painted library exactly as the game does, and adds the review switch
(review-bar.js): two buttons above the pitch, Painted and Blender, that change the players' art while a match plays or
is paused. Nothing is written inside --root. The copy differs from the game in three ways only, each asserted:
the build carries style D as well as E; the review switch is added to its list of modules; the version label says it
is a review preview. Everything else, the engine and the saved-game format included, is the checkout's.
"""
import argparse, json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:70], s.count(a)); s = s.replace(a, b)
    open(path, 'w').write(s)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--root', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--out', required=True)
    ap.add_argument('--name', default='soccer-manager-91-review.html'); ap.add_argument('--label', default='review'); ap.add_argument('--default', default='E', choices=['E', 'D'], help='the style the match view starts in (D: for measuring the Blender style as a build that ships it would run)'); ap.add_argument('--says', default='Blender D2: standing, walking, running, sprint starts. Other actions still painted.')
    a = ap.parse_args()
    assert not os.path.exists(a.out) or not os.listdir(a.out), '--out must be new or empty'; os.makedirs(a.out, exist_ok=True)
    files = subprocess.run(['git', '-C', a.root, 'ls-files', '-z', '-c', '-o', '--exclude-standard'], check=True, capture_output=True).stdout
    files = b'\0'.join(f for f in files.split(b'\0') if f and os.path.exists(os.path.join(a.root.encode(), f))) + b'\0'
    tar = os.path.join(a.out, '.src.tar'); subprocess.run(['tar', '-C', a.root, '--null', '-T', '-', '-cf', tar], input=files, check=True); subprocess.run(['tar', '-x', '-C', a.out, '-f', tar], check=True); os.remove(tar)
    assert os.path.exists(os.path.join(a.out, 'assets/matchday/isometric/D/blender-24.png')), 'the checkout has no Blender library (assets/matchday/isometric/D)'
    md = os.path.join(a.out, 'src/matchday')
    data = { 'styles': [['E', 'Painted'], ['D', 'Blender D2']], 'says': { 'E': 'Painted: the library as the game has it today.', 'D': a.says } }
    open(os.path.join(md, 'review-bar.js'), 'w').write("(function(root){ root.Matchday.reviewBarData = " + json.dumps(data) + "; })(typeof window!=='undefined'? window : globalThis);\n" + open(os.path.join(HERE, 'review-bar.js')).read())
    edit(os.path.join(a.out, 'build.py'), [("'audio.js', 'matchday-ui.js']", "'audio.js', 'matchday-ui.js', 'review-bar.js']")])
    ui = os.path.join(a.out, 'ui.html'); s = open(ui).read(); i = s.index("const APP_VERSION = '"); j = s.index("'", i + 21); label = s[i + 21:j]
    edit(ui, [("const APP_VERSION = '" + label + "'", "const APP_VERSION = '" + label + "-" + a.label + "'")])
    env = dict(os.environ, ISO_STYLES='E,D', ISO_DEFAULT=a.default); subprocess.run([sys.executable, 'build.py'], cwd=a.out, check=True, env=env)
    if a.name != 'soccer-manager-91.html': os.replace(os.path.join(a.out, 'soccer-manager-91.html'), os.path.join(a.out, a.name))
    print('built', os.path.join(a.out, a.name), os.path.getsize(os.path.join(a.out, a.name)), 'bytes; label', label + '-' + a.label)
if __name__ == '__main__': main()
