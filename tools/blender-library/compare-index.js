// The comparison library's index, without its pictures.
//
// Stage Q, Q-b1, the closeout (13 December 2026): the pictures the longer strides replaced are no longer in the game's sheets;
// they are kept in assets/matchday/archive/D (retire_sheets.py). The comparison library is the two together: the game's
// index with the archive's poses, officials and movement names (run: stride, start: accel) back in. retire_sheets.py
// --compare writes its pictures for a comparison build; this gives the same index for the tools and tests that only need
// to know which picture the game would choose (the measures of the first two Q-b1 checkpoints, the original sprint check).
// Its rows are the two indexes' rows one after the other: the keys are right, the places are each sheet's own.
//   const lib = require('./tools/blender-library/compare-index.js')(root, 24)
const fs = require('fs'), path = require('path');
module.exports = function compareIndex(root, spr){
  const R = root || path.join(__dirname, '..', '..'), J = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
  const m = J(`assets/matchday/isometric/D/blender-${spr || 24}.json`), a = J(`assets/matchday/archive/D/blender-${spr || 24}.json`);
  return Object.assign({}, m, { poses: Object.assign({}, m.poses, a.poses), moves: Object.assign({}, m.moves, a.moves), officials: [...new Set([...(m.officials || []), ...(a.officials || [])])].sort(), rows: m.rows.concat(a.rows), comparison: true });
};
