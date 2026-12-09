#!/bin/bash
# Stage D, D-a: the match officials (the referee's raised arm, the linesmen with their flags), with the settings of render.sh
# unchanged (the locked model D2: --model d2 --fit --sun 4.4 --sky 0.3 --samples 6). The figure is the locked script's; the
# flag is added by officials_figure.py. The poses are the game's own, with the flag's end points so that each cell holds it.
#   BPY_PYTHON=<a Python 3.11 with bpy 5.0.1> tools/blender-library/render-officials.sh <out dir> [--only stem,stem]
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"; OUT="$1"; shift
mkdir -p "$OUT"; python3 "$HERE/officials_figure.py" --joints-out "$OUT/joints-officials.json"
exec "${BPY_PYTHON:-python3}" "$HERE/officials_figure.py" --joints "$OUT/joints-officials.json" --frames "$HERE/frames-officials.json" --out "$OUT" \
  --model d2 --fit --sun 4.4 --sky 0.3 --samples 6 "$@"
