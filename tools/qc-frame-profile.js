'use strict';
// Stage Q, Q-c1 (John, 18 December 2026, 19:01): what the page is doing in its LONGEST FRAMES while a match is watched, so that
// the work of Q-c3 (worst frames and freezes, phone frame pacing) starts from evidence rather than assumption. On the phone
// stand-in of tools/phone-probe.js (the Galaxy's size, the processor slowed six times, the page's random numbers seeded) it
// watches the first match of a fresh game from the tap on Watch the match, with the V8 profiler sampling the page throughout,
// and a heartbeat of animation frames. For every frame longer than the threshold it reports the functions that ran in it (their
// own time), with the memory clean-up shown as "(garbage collector)"; and, over the whole run, the page's time in its own code, the memory clean-up, the browser's
// own work ("(program)") and idle. A DEVELOPMENT file or the customer game may be used: it needs neither the measuring screen nor anything else.
//   node tools/qc-frame-profile.js <site dir> [--file soccer-manager-91.html] [--rate 6] [--seconds 70] [--over 150] [--json out]
// It sends nothing: every host but 127.0.0.1 is refused, usage events and the leaderboard are off in its own browser profile.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0? argv[i + 1] : d; };
const SITE = path.resolve(argv[0] || '.'), FILE = opt('file', 'soccer-manager-91.html'), RATE = +opt('rate', 6), SECONDS = +opt('seconds', 70), OVER = +opt('over', 150), OUT = opt('json', '');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/' + FILE; const f = path.join(SITE, p);
  if (path.resolve(f).indexOf(SITE) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); res.end('no'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const INIT = seed => { let a = seed >>> 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e) {} try { if (navigator.sendBeacon) navigator.sendBeacon = () => false; } catch (e) {}
  const B = window.__beats = []; window.__beat = on => { window.__beating = on; if (!on) return; const raf = window.requestAnimationFrame.bind(window); const tick = ts => { if (!window.__beating) return; B.push(performance.now()); raf(tick); }; raf(tick); }; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 384, height: 692 }, deviceScaleFactor: 3.75, isMobile: true, hasTouch: true });
  let outside = 0; await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => { outside++; r.abort(); }); await ctx.addInitScript(INIT, 91);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL); await page.waitForSelector('[data-a="setup"]'); await sleep(500);
  await page.click('[data-a="setup"]'); await sleep(200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill('Probe'); await page.click('[data-a="start"]'); await sleep(500);
  if (await page.$('[data-a="preseason"]')){ for (const s of ['[data-a="preseason"]', '[data-a="sponsor"]', '[data-a="tickets"][data-m="12"]', '[data-a="home"]']){ if (await page.$(s)) await page.click(s); await sleep(150); } }
  await page.waitForFunction(() => { const A = window.Matchday.isoAssets; const st = window.Matchday.isoDefaultStyle || 'B'; if (!A || (A.isReady && !A.isReady(st))) return false; return !A.planeState || [16, 12].every(s => ['ready', 'old way', 'no sheets'].indexOf(A.planeState(s, st)) >= 0); }, null, { timeout: 120000 });
  await page.click('[data-a="play"]'); await page.waitForSelector('[data-a="pm-watch"]');
  const cdp = await ctx.newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  if (RATE > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  await cdp.send('Profiler.start'); const at0 = await page.evaluate(() => performance.now());
  const tap = await page.evaluate(() => { window.__beat(true); const t = performance.now(); document.querySelector('[data-a="pm-watch"]').click(); return t; });
  await sleep(SECONDS*1000);
  const beats = await page.evaluate(() => { window.__beat(false); return window.__beats; });
  const { profile } = await cdp.send('Profiler.stop'); await browser.close(); server.close();
  // the profile's clock in the page's clock: the profile starts when the page's clock read at0 (to within a few milliseconds)
  const nodes = new Map(profile.nodes.map(n => [n.id, n])); let t = profile.startTime; const samples = profile.samples.map((s, i) => { t += profile.timeDeltas[i] || 0; return { id: s, t: (t - profile.startTime)/1000 + at0 }; });
  const file = n => (n.callFrame.url || '').split('/').pop().split('?')[0] || '', fn = n => n.callFrame.functionName || '(anonymous)';
  const label = n => n.callFrame.url? fn(n) + ' (line ' + (n.callFrame.lineNumber + 1) + ')' : fn(n);   // (the game is one page, so a line of the built page)
  const parent = new Map(); for (const n of profile.nodes) for (const c of (n.children || [])) parent.set(c, n.id);
  const stackOf = id => { const a = []; for (let k = id; k !== undefined; k = parent.get(k)){ const n = nodes.get(k); if (n.callFrame.functionName) a.push(n.callFrame.functionName); } return a; };
  const frames = []; for (let i = 1; i < beats.length; i++) frames.push({ a: beats[i - 1], b: beats[i], d: beats[i] - beats[i - 1] });
  const dt = samples.length > 1? (samples[samples.length - 1].t - samples[0].t)/samples.length : 0.5;
  const long = frames.filter(f => f.d > OVER).map(f => { const by = new Map(), callers = new Map(); for (const s of samples) if (s.t >= f.a && s.t < f.b){ const n = nodes.get(s.id), k = label(n); by.set(k, (by.get(k) || 0) + dt);
        const st = stackOf(s.id).slice(0, 6).join(' < '); callers.set(st, (callers.get(st) || 0) + dt); }
      return { at: Math.round(f.a - tap), ms: +f.d.toFixed(0), top: [...by].sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${v.toFixed(0)} ms`), stacks: [...callers].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => `${v.toFixed(0)} ms: ${k}`) }; });
  const byFile = new Map(); let gc = 0; for (const s of samples){ const n = nodes.get(s.id); const f = n.callFrame.url? "the game's code" : fn(n); byFile.set(f, (byFile.get(f) || 0) + dt); if (f === '(garbage collector)') gc += dt; }
  const res = { rate: RATE, seconds: SECONDS, over: OVER, frames: frames.length, long, gcMs: Math.round(gc), byFile: Object.fromEntries([...byFile].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => [k, Math.round(v)])), outside, errors };
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  console.log(`frame profile: ${FILE}, processor slowed ${RATE}x, ${SECONDS} s from the tap on Watch the match; ${frames.length} frames; ${long.length} longer than ${OVER} ms; requests beyond 127.0.0.1 ${outside}; page errors ${errors.length}`);
  for (const f of long){ console.log(`  ${f.ms} ms at ${(f.at/1000).toFixed(1)} s after the tap: ${f.top.join('; ')}`); for (const s of f.stacks) console.log('      ' + s); }
  console.log('  the page\'s time over the whole run, by kind: ' + Object.entries(res.byFile).map(([k, v]) => `${k} ${v} ms`).join('; ') + `; memory clean-up ${res.gcMs} ms in all`);
})().catch(e => { console.error(e); process.exit(1); });
