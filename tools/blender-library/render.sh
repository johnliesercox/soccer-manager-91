#!/bin/bash
# The Blender player library: the one command that renders it, with the settings John approved on 3 December 2026 (model
# D2). Do not change a setting here without his approval: every picture of every player depends on them being the same.
#   BPY_PYTHON=<a Python 3.11 with bpy 5.0.1> tools/blender-library/render.sh <out dir> [extra blender_figure.py options,
#                                                                                         such as --only stem,stem]
# Writes, for each grid of frames-library.json, the colour, depth, mask, material and pattern pictures and a .json of its
# cells. About 1.4 seconds a cell on one core. tools/blender-library/build_sheets.py turns the result into the game's sheets.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"; OUT="$1"; shift
exec "${BPY_PYTHON:-python3}" "$ROOT/tools/visual-rnd/blender_figure.py" --joints "$ROOT/tools/visual-rnd/stage-r/joints-r.json" --frames "$HERE/frames-library.json" --out "$OUT" \
  --model d2 --fit --sun 4.4 --sky 0.3 --samples 6 "$@"
