// Stage Q, Q-b5e: switches off the five approved Q-b5e rules (CFG.QB5E) in an engine module, giving the rules approved at Q-b5d.
// (Since Q-d1, CFG.QB5E also holds Q38, no youth coach wage for no youth coach, so that this gives the Q-b5d game still.)
// For the suites and tools that hold the engine to older engines or to references recorded before Q-b5e (as they already switch
// off earlier approved changes such as CFG.TACTICS). An engine from before Q-b5e has no such switches and is returned untouched.
// test-qb5e.js part 0 proves that with them off the engine is the Q-b5d engine in every field.
module.exports = X => { if (X && X.CFG && X.CFG.QB5E) for (const k of Object.keys(X.CFG.QB5E)) X.CFG.QB5E[k] = false; return X; };
