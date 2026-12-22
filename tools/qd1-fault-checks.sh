#!/bin/bash
# (Q-d1 record: the paths are those of the machine the checks ran on; the results are in tools/reference/qd1/fault-checks.txt.)
# Fault checks for tools/qd1-careers.js and the corrected test-contracts.js: each fault in a scratch copy, never the repository.
R=/home/claude/soccer-manager-91; F=/home/claude/qd1/fault; out=/home/claude/qd1/fault-checks.txt; : > $out
mk(){ rm -rf $F; mkdir -p $F; ln -s $R/node_modules $F/node_modules; (cd $R && git ls-files -z | xargs -0 -I{} cp --parents {} $F/ 2>/dev/null); cp $R/engine.js $R/ui.html $R/sw.js $R/test-*.js $F/ 2>/dev/null; mkdir -p $F/tools; cp $R/tools/*.js $F/tools/; cp $R/harness.js $F/; }
run(){ # name, python replacement on engine.js
  mk; python3 - "$2" "$3" <<'PY'
import sys; p='/home/claude/qd1/fault/engine.js'; s=open(p).read(); a,b=sys.argv[1],sys.argv[2]
assert a in s, 'pattern missing: '+a[:60]; s=s.replace(a,b,1); open(p,'w').write(s)
PY
  r=$(cd $F && timeout 600 node tools/qd1-careers.js smoke /home/claude/qd1/fault-out 2>&1 | grep -m2 "FAIL" | cut -c1-230); echo "$1 => ${r:-NOT CAUGHT}" | tee -a $out; }
run "gate receipts not in the record" "if (isHuman(state, club.id)){ club.ledger.push(" "if (isHuman(state, club.id) && label!=='Gate receipts'){ club.ledger.push("
run "three promoted from each division" "if (pos<=2 && d>1){ moves.push" "if (pos<=3 && d>1){ moves.push"
run "players do not age" "    for (const p of squadOf(state,c)){
      p.age++;" "    for (const p of squadOf(state,c)){
      if (p.id%7) p.age++;"
run "the honours miss a season" "    state.honours.push(h); }" "    if (state.season%2) state.honours.push(h); }"
run "a player kept with no contract" "if (p.years<=1){" "if (p.years<=0){"
run "a save that loses the club's training on loading" "function restore(state){ let m=0;" "function restore(state){ for (const c of state.clubs||[]) c.training='normal'; let m=0;"
run "the league table's points" "credit(state, c, prizeFor(d,pos), 'League prize money');" "credit(state, c, prizeFor(d,pos), 'League prize money'); if (pos===1) c.st.pts += 1;"
# test-contracts.js with its old loop
mk; python3 - <<'PY'
p='/home/claude/qd1/fault/test-contracts.js'; s=open(p).read()
a="if (H.has('[data-a=\"continue-week\"]')){ if (/Suspended:/.test(H.text())) bansSeen++; await H.click('[data-a=\"continue-week\"]', 60); await H.settle(); } "
assert a in s; s=s.replace(a,''); open(p,'w').write(s)
PY
r=$(cd $F && timeout 900 node test-contracts.js 2>&1 | grep -m1 "TEST FAIL" | cut -c1-200); echo "test-contracts.js with the loop as it was => ${r:-NOT CAUGHT}" | tee -a $out
