'use strict';
// Stage Q, Q-b5c: THE LAYOUT PROPOSAL of 17 December 2026. NOT PART OF THE GAME. The figures the proposed pre-match screen would show,
// worked out from the game as it stands by the engine's own functions and nothing else. It reads; it writes nothing, keeps nothing
// and draws no random number. Used in the page by layouts.js and under node by figures.js, so both show the same sums.
//
// WHAT IS SHOWN, AND WHO DECIDES IT
//   Your side      the eleven the match would build from your selection and formation (Engine.buildXI, the Squad screen's own
//                  figures): defence, midfield, attack, and one overall figure, at every grade of scout.
//   Their side     the eleven they would field today (Engine.autoSelect), the same eleven the scout's report already compares
//                  with yours in words. A figure is shown exactly where the engine's report gives the words:
//                    the overall figure where the report has "their eleven" (R.whole): an Average scout and better;
//                    defence, midfield and attack where it has the three lines (R.lines): a Good scout and better;
//                    nothing for a club with a human manager, whatever the grade (the engine leaves both out).
//                  So the rule of who may see what stays the engine's own, untouched.
//   Overall        Engine.sidePower: the engine's one number for an eleven, the three lines taken together with midfield counting
//                  for 40% and attack and defence for 30% each. It is what the report's "stronger, level, weaker" is worked from.
//   Your plan      where mentality or pressing moves one of your lines in the match, the line as the match will use it
//                  (the same arithmetic as Engine.matchModel; figures.js holds the two together).
(function(root){
  function model(E, st, opts){ opts = opts || {};
    const u = st.clubs[st.userClub]; if (!u) return null;
    const fx = opts.euro? E.scoutEuroFixture(st) : E.scoutFixture(st); if (!fx || !fx.opp) return null;
    const R = E.scoutReport(st, undefined, { fixture: fx }), O = fx.opp, euro = fx.type === 'euro';
    const form = euro? (u.euroFormation || u.formation || '4-4-2') : (u.formation || '4-4-2');
    const xi = euro? E.buildXI(st, u, st.euroSel || [], form) : E.buildXI(st, u, st.userSel || [], u.formation);
    const sM = E.teamStrength(xi), fig = s => ({ all: E.sidePower(s), def: s.defEff, mid: s.mid, att: s.att });
    const mine = fig(sM); let theirs = null;
    if (R && (R.whole !== undefined || R.lines !== undefined)){ const s = fig(E.teamStrength(E.autoSelect(st, O))); theirs = {};
      if (R.whole !== undefined) theirs.all = s.all;
      if (R.lines !== undefined){ theirs.def = s.def; theirs.mid = s.mid; theirs.att = s.att; } }
    // the plan: one for every match (Engine.planOf). Mentality and pressing move the lines; passing and shooting do not.
    const T = E.CFG.TACTICS, plan = E.planOf(u); let played = null;
    if (T && T.on){ played = { def: sM.defEff*(1 - (plan.m > 0? T.DEF_DOWN : T.DEF_UP)*plan.m)*(1 - (plan.r > 0? T.PRESS_DEF_HI : T.PRESS_DEF_LO)*plan.r), mid: sM.mid*(1 + T.PRESS_MID*plan.r), att: sM.att*(1 + (plan.m > 0? T.ATT_UP : T.ATT_DOWN)*plan.m) }; played.all = Math.pow(played.mid, 0.4)*Math.pow(played.att, 0.3)*Math.pow(played.def, 0.3); }
    const moved = !!played && ['def', 'mid', 'att'].some(k => Math.round(played[k]) !== Math.round(mine[k]));
    return { fx, R, O, euro, form, xi, picked: xi.length, mine, theirs, plan, played, moved, sM };
  }
  root.QB5C = { model };
})(typeof globalThis !== 'undefined'? globalThis : this);
