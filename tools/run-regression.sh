#!/bin/bash
# The full regression, with everything it needs prepared first.
#
# John, 16 December 2026 (18:32): "Please ensure the comparison preview and any other required test dependencies are also prepared
# automatically before future full regressions." On that day a machine was replaced and the regression that followed found two suites
# short of something that had simply been lying about on the old machine: test-hof.js had no copy of the game to boot, and
# test-dev-split.js had no comparison preview for its last check. This script makes both, and checks the rest, before a suite is run.
#
#   tools/run-regression.sh <out dir> [<commit>]
#
#   <out dir>   a new or empty folder OUTSIDE the repository: the snapshot, every suite's own output, the log and the summary go there
#   <commit>    the commit to test (default HEAD). The suites run on a copy made from the commit itself (git archive), never on the
#               working folder, so work in hand cannot leak into the result. Commit first; this refuses if the folder has changes
#               to tracked files and no commit was named.
#
# What it prepares, in this order, and stops if any of it fails:
#   1. the test tools: node, python3, jsdom, @napi-rs/canvas and playwright load, and the test browser starts
#   2. the copy of the commit, with the repository's node_modules beside it
#   3. the customer game and the development file (python3 build.py)
#   4. the rules-on preview (PREVIEW=subs)
#   5. the comparison library (tools/blender-library/retire_sheets.py --compare build/compare-library) and the comparison preview
#      (PREVIEW=compare), then the plain build once more, so the files end as a plain build leaves them
#   6. a check that the customer game it built is, byte for byte, the one in the commit
#   7. the copy of the built game that test-hof.js boots (/tmp/sm91-ladder-test.html), made from THIS build, never left from another
# Then it runs every test-*.js: two lanes side by side, and after them, alone, the suites that time themselves.
# Nothing else should be running on the machine. About an hour on two cores.
#
# It writes <out dir>/summary.txt and prints it: how many suites, how many passed, and each that did not, marked as one of the three
# KNOWN exceptions or as NOT KNOWN. It changes no limit and judges nothing: a known exception is listed with its own line of output
# so that it can be read against the record. Exit status 0 only if nothing failed outside the known three.
set -u
OUT="${1:-}"; REF="${2:-}"
if [ -z "$OUT" ]; then echo "usage: tools/run-regression.sh <out dir> [<commit>]"; exit 2; fi
REPO="$(cd "$(dirname "$0")/.." && pwd)"
case "$(mkdir -p "$OUT" && cd "$OUT" && pwd)/" in "$REPO"/*) echo "the out dir must be outside the repository"; exit 2;; esac
OUT="$(cd "$OUT" && pwd)"
if [ -n "$(ls -A "$OUT" 2>/dev/null)" ]; then echo "the out dir is not empty: $OUT"; exit 2; fi
cd "$REPO" || exit 2
if [ -z "$REF" ]; then
  if [ -n "$(git status --porcelain --untracked-files=no)" ]; then echo "the working folder has changes to tracked files: commit them, or name a commit to test"; exit 2; fi
  REF=HEAD
fi
SHA="$(git rev-parse --verify "$REF^{commit}" 2>/dev/null)" || { echo "not a commit: $REF"; exit 2; }
KNOWN="test-phase25.js test-ahead.js test-camera.js"                 # the three known exceptions (STAGE-Q-BACKLOG.md): the setup stopwatch, Q25, Q30
ALONE="test-phase25.js test-contact.js test-matchday.js test-match-records.js test-style.js"   # the suites that time themselves
HEAVY="test-qb5b.js test-qd2-fixes.js test-qd3-figures.js test-qd4-fixes.js test-qd4.js"   # test-qd4-fixes.js times taps and six-second waits and test-qd4.js opens some 1,500 pages (Q-d4); test-qd2-fixes.js times taps, test-qd3-figures.js a six-second limit, and the other  needs about 4.9 GB: twice stopped by the machine for want of memory beside another suite (22 and 23 December 2026), so it runs by itself
CI="$OUT/ci"; LOG="$OUT/suites.log"; PRE="$OUT/prerequisites.txt"; mkdir -p "$CI" "$OUT/suites"; : > "$LOG"; : > "$PRE"
say(){ echo "$@" | tee -a "$PRE"; }
fail(){ say "PREREQUISITE FAILED: $*"; say "No suite was run."; exit 3; }
unset NODE_PATH
say "Full regression of $SHA ($(git log -1 --format=%s "$SHA" | cut -c1-90))"
say "Started $(date '+%Y-%m-%d %H:%M:%S'), $(nproc) cores"

# 1. the test tools
[ -d "$REPO/node_modules" ] || fail "no node_modules in the repository: run npm install"
say "1. tools: node $(node --version), $(python3 --version 2>&1)"
( cd "$REPO" && node -e "require('jsdom'); require('@napi-rs/canvas'); require('playwright'); console.log('   jsdom ' + require('jsdom/package.json').version + ', @napi-rs/canvas ' + require('@napi-rs/canvas/package.json').version + ', playwright ' + require('playwright/package.json').version)" ) 2>&1 | tee -a "$PRE"; [ "${PIPESTATUS[0]}" -eq 0 ] || fail "a test module does not load (npm install)"
( cd "$REPO" && node -e "require('playwright').chromium.launch().then(b => b.version() && b.close()).then(() => console.log('   the test browser starts')).catch(e => { console.log('   the test browser does not start: ' + e.message.split('\n')[0]); process.exit(1); })" ) 2>&1 | tee -a "$PRE"; [ "${PIPESTATUS[0]}" -eq 0 ] || fail "the test browser does not start (npx playwright install chromium)"

# 2. the copy of the commit
git archive "$SHA" | tar -x -C "$CI" || fail "could not copy the commit"
ln -s "$REPO/node_modules" "$CI/node_modules"
cp "$CI/soccer-manager-91.html" "$OUT/committed-soccer-manager-91.html"
say "2. a copy of the commit is in $CI ($(ls "$CI"/test-*.js | wc -l) suites)"
cd "$CI" || fail "no snapshot"

# 3 to 5. the builds
python3 build.py > "$OUT/build.log" 2>&1 || fail "python3 build.py (see build.log)"
say "3. the customer game and the development file are built"
PREVIEW=subs python3 build.py >> "$OUT/build.log" 2>&1 || fail "PREVIEW=subs python3 build.py (see build.log)"
say "4. the rules-on preview is built"
python3 tools/blender-library/retire_sheets.py --compare build/compare-library >> "$OUT/build.log" 2>&1 || fail "the comparison library (see build.log)"
PREVIEW=compare python3 build.py >> "$OUT/build.log" 2>&1 || fail "PREVIEW=compare python3 build.py (see build.log)"
python3 build.py >> "$OUT/build.log" 2>&1 || fail "the plain build after the previews (see build.log)"
for f in soccer-manager-91.html index.html soccer-manager-91-dev.html soccer-manager-91-subs-preview.html soccer-manager-91-compare-preview.html; do [ -s "$f" ] || fail "$f was not built"; done
say "5. the comparison library and the comparison preview are built; the plain build was made last"

# 6. the customer game built here is the one in the commit
if cmp -s soccer-manager-91.html "$OUT/committed-soccer-manager-91.html"; then say "6. the customer game built here is, byte for byte, the one in the commit ($(wc -c < soccer-manager-91.html) bytes)"
else fail "the customer game built from the commit is NOT the soccer-manager-91.html in the commit: the commit's built file is stale (run python3 build.py and commit it)"; fi
rm -f "$OUT/committed-soccer-manager-91.html"

# 7. the copy test-hof.js boots, from this build
cp soccer-manager-91.html /tmp/sm91-ladder-test.html && cmp -s soccer-manager-91.html /tmp/sm91-ladder-test.html || fail "could not put the built game at /tmp/sm91-ladder-test.html"
say "7. /tmp/sm91-ladder-test.html is a copy of this build (for test-hof.js)"
say "Prerequisites complete $(date '+%H:%M:%S'). Running the suites."

# the suites
ALL=$(ls test-*.js); A=""; B=""; i=0
for f in $ALL; do case " $ALONE $HEAVY " in *" $f "*) continue;; esac; if [ $((i % 2)) -eq 0 ]; then A="$A $f"; else B="$B $f"; fi; i=$((i+1)); done
run(){ for f in "$@"; do s=$(date +%s); timeout 2400 node "$f" > "$OUT/suites/$f.log" 2>&1; c=$?; e=$(date +%s); echo "$f exit $c $((e-s))s" >> "$LOG"; done; }
run $A & run $B & wait
run $HEAVY
echo "LANES DONE" >> "$LOG"; sleep 20
run $ALONE
echo "ALLDONE" >> "$LOG"

# the summary
S="$OUT/summary.txt"; total=$(grep -c " exit " "$LOG"); passed=$(grep -c " exit 0 " "$LOG"); other=0
{ echo "Full regression of $SHA"; echo "Finished $(date '+%Y-%m-%d %H:%M:%S'). Prerequisites: all seven prepared and checked before the first suite (prerequisites.txt)."
  echo "$total suites, $passed passed, $((total - passed)) did not. $(awk '$2=="exit" {s+=$4} END {print s}' "$LOG") suite-seconds in all."
  for f in $(grep " exit " "$LOG" | grep -v " exit 0 " | awk '{print $1}'); do
    case " $KNOWN " in *" $f "*) k="KNOWN exception";; *) k="NOT KNOWN"; other=$((other+1));; esac
    echo; echo "  $f: $k ($(grep "^$f " "$LOG" | cut -d' ' -f2-))"; grep -h "FAIL" "$OUT/suites/$f.log" | head -6 | cut -c1-240 | sed 's/^/      /'
  done
  echo; if [ "$other" -eq 0 ]; then echo "Nothing failed outside the three known exceptions."; else echo "$other suite(s) failed that are NOT known exceptions."; fi
  echo; echo "Checks worth reading even when they pass:"
  echo "  test-dev-split.js: $(tail -1 "$OUT/suites/test-dev-split.js.log")  (29 when both previews are present)"
  echo "  test-style.js: $(grep -h '^cost:' "$OUT/suites/test-style.js.log" | cut -c1-120)"
  echo "  test-hof.js: $(grep "^test-hof.js " "$LOG" | cut -d' ' -f2-)"
} > "$S"
cat "$S"
[ "$other" -eq 0 ]
