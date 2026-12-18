'use strict';
// Stage Q, Q-c1 (profiling): how often the JavaScript engine THROWS AWAY its fastest compiled code for the match code while matches
// are built (a "deoptimisation": the code met objects of a shape it had not been compiled for, and drops back to slower code until
// it is compiled again). It builds the first matches of the FIXED SET (tools/qc-fixture.js) twice over in a child Node process run
// with --trace-deopt, and reports the time of each build in order (how long the code takes to settle), and the deoptimisations
// counted by function and by reason. The browser runs the same engine (V8) as Node.
//   node tools/qc-deopt.js <site dir> <fixture.json> [--matches 12]
const { spawnSync } = require('child_process'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv[0]), FX = path.resolve(argv[1]), N = +opt('matches', 12);
const child = `const R=${JSON.stringify(SITE)};const E=require(R+'/engine.js');globalThis.Engine=E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene']) require(R+'/src/matchday/'+f+'.js');
const MD=globalThis.Matchday;const FX=require(${JSON.stringify(FX)});const t=[];
for(let k=0;k<2;k++)for(const x of FX.whole.slice(0,${N})){const c=JSON.parse(JSON.stringify(x.pres));const t0=process.hrtime.bigint();MD.createScene(MD.withTimeline(c));t.push(Math.round(Number(process.hrtime.bigint()-t0)/1e6));}
console.log('QC-TIMES '+t.join(','));`;
const r = spawnSync(process.execPath, ['--trace-deopt', '-e', child], { encoding: 'utf8', maxBuffer: 256 << 20 }); const out = (r.stdout || '') + (r.stderr || '');
const times = ((out.match(/QC-TIMES ([\d,]+)/) || [])[1] || '').split(',').map(Number);
const count = re => { const m = new Map(); for (const x of out.matchAll(re)) m.set(x[1], (m.get(x[1]) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const byFn = count(/bailout \(kind: [^,]*, reason: [^)]*\): begin\. deoptimizing[^<]*<JSFunction ([A-Za-z_$.]+)/g), byReason = count(/bailout \(kind: [^,]*, reason: ([^)]*)\)/g);
const total = byReason.reduce((s, x) => s + x[1], 0);
console.log(`${2*N} builds of the first ${N} fixed matches, in order (ms): ${times.join(', ')}`);
console.log(`deoptimisations: ${total}; by function: ${byFn.slice(0, 12).map(([k, v]) => k + ' ' + v).join(', ')}`);
console.log(`by reason: ${byReason.slice(0, 8).map(([k, v]) => k + ' ' + v).join('; ')}`);
