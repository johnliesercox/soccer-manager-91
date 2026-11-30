'use strict';
// Milestone 4 (the matchday experience): the safeguard for its presentation-only stages.
//
// John's rule (30 November 2026): for a presentation-only change "the existing match results, scorers, cards, injuries, statistics,
// saved-game outcomes and random-number sequence should remain unchanged". The strongest proof of that is not a comparison of
// results but that the engine is the same file: this suite holds engine.js, byte for byte, to the approved Milestone 3 checkpoint
// (commit 747543d), whose fingerprints are in tools/reference/milestone-3-fingerprints.json.
//
// It also holds each stage to what that stage said it would touch:
//   STAGE A1 (interface wording, the feedback button, menu defaults, manager separation): the engine, EVERY module of the match
//   viewer and all the painted art are untouched.
// A later stage that means to change the viewer or the art edits the STAGE lists below and says why in its report; a stage that
// means to change the engine (only stage B's record of penalties and free kicks is approved to) replaces the engine check with the
// whole-game identity test, as Milestone 3 did. Nothing here is to be re-recorded simply because it fails.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c){ fails++; console.log('FAIL', m); } };
const md5 = f => crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, f))).digest('hex');
const REF = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/reference/milestone-3-fingerprints.json'), 'utf8'));
const walk = d => fs.readdirSync(path.join(__dirname, d), { withFileTypes: true }).flatMap(e => e.isDirectory()? walk(d + '/' + e.name) : [d + '/' + e.name]);

// what the stages so far were approved to change, by John, in the match viewer and the art: nothing yet
const VIEWER_CHANGED = [];      // paths under src/matchday/ that a stage has deliberately changed, each with its stage in a comment
const ART_CHANGED = false;      // true once a stage has deliberately changed the painted art (stage A2: the four corners)

ok(REF.commit === '747543d' && /^[0-9a-f]{32}$/.test(REF.engine), 'the reference is the Milestone 3 checkpoint, 747543d');
ok(md5('engine.js') === REF.engine, 'engine.js is byte for byte the engine of the approved Milestone 3 checkpoint: no result, scorer, card, injury, statistic, saved game or random number can have changed');
{ const now = walk('src/matchday').sort(), then = Object.keys(REF.matchday).sort(); const moved = now.filter(f => !VIEWER_CHANGED.includes(f) && REF.matchday[f] !== md5(f)), gone = then.filter(f => !now.includes(f)), added = now.filter(f => !then.includes(f) && !VIEWER_CHANGED.includes(f));
  ok(moved.length === 0 && gone.length === 0 && added.length === 0, `the match viewer: all ${then.length} modules are the Milestone 3 ones, apart from the ${VIEWER_CHANGED.length} a stage has said it changed` + (moved.length || gone.length || added.length? ` | changed: ${moved.join(', ')} gone: ${gone.join(', ')} new: ${added.join(', ')}` : '')); }
{ const art = walk('assets/matchday').sort(); const h = crypto.createHash('md5'); for (const f of art) h.update(f + ':' + md5(f) + '\n'); const same = art.length === REF.art.files && h.digest('hex') === REF.art.digest;
  ok(ART_CHANGED? true : same, ART_CHANGED? 'the painted art has been changed by a stage that said so' : `the painted art: all ${REF.art.files} files are the Milestone 3 ones`); }
// the rules switches still hold the older rules: they are part of the engine, so this follows from the first check, and is said plainly
{ const E = require('./engine.js'); ok(typeof E.playMatch === 'function' && E.SAVE_VERSION === 4, 'and the save format is still 4'); }
console.log(`${checks} checks, ${fails} failures`);
console.log(fails? 'PRESENTATION-ONLY SAFEGUARD FAILED' : 'PRESENTATION-ONLY SAFEGUARD OK');
process.exit(fails? 1 : 0);
