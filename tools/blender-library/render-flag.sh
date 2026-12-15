#!/bin/bash
# Stage Q, the artwork review (15 December 2026): the linesman's flag pictures rendered again, with a pole of the radius asked
# for and the cloth whole. The locked model D2 and its settings, exactly as render-officials.sh (--model d2 --fit --sun 4.4
# --sky 0.3 --samples 6); the flag is officials_figure.py's, with its pole's radius and the cell's fit asked for here.
#   BPY_PYTHON=<a Python 3.11 with bpy 5.0.1> tools/blender-library/render-flag.sh <out dir> <pole radius in metres> [--only stem,stem]
# SM91_FLAG_AIM=1 in the environment: the pole from his hand to its tip, as designed (officials_figure.py says what was found).
# The three picture sizes are made from one render, so a pole that is to be a pixel across at each size is three renders
# (0.0208, 0.0313 and 0.0417 m), each size then taken from its own (tools/blender-library/flag_sheets.py).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="$1"; R="$2"; shift; shift
mkdir -p "$OUT"; export SM91_FLAG_POLE="$R"
python3 "$HERE/officials_figure.py" --joints-out "$OUT/joints-officials.json" --frames "$HERE/frames-officials-flag.json"
exec "${BPY_PYTHON:-python3}" "$HERE/officials_figure.py" --joints "$OUT/joints-officials.json" --frames "$HERE/frames-officials-flag.json" --out "$OUT" \
  --model d2 --fit --sun 4.4 --sky 0.3 --samples 6 "$@"
