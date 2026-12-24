// Stage Q, Q-d3 (Q60): in play as a customer has it (nothing paused, nothing hurried), are men drawn as the old generated figures because
// the Blender sheet of that camera distance is still being read? Counted from the drawing itself. NOT PART OF THE GAME.
//   node tools/qd3-first-figures.js <site dir>        (SLOW=4 slows the processor four times, as a phone; WAITS=0,5,15 seconds on the
//   club screen before the first match). The match before is not watched; then the phone is turned in the middle of a match.
const L = require('./qd2-lib.js'); const SITE = process.argv[2] || '.', SLOW = +process.env.SLOW || 1, WAITS = (process.env.WAITS || '0,5,15').split(',').map(Number); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const web = await L.site(require('path').resolve(SITE)), browser = await L.chromium.launch();
  for (const V of [{ n: 'phone upright', w: 384, h: 692 }, { n: 'phone sideways', w: 780, h: 360 }, { n: 'desktop', w: 1366, h: 768 }]) for (const wait of WAITS){
    const ctx = await browser.newContext({ viewport: { width: V.w, height: V.h } }); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());
    await ctx.addInitScript(() => { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); });
    const page = await ctx.newPage(); if (SLOW > 1){ const c = await ctx.newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: SLOW }); }
    const click = async s => { await page.click(s, { timeout: 60000 }); await sleep(200); }; const t0 = Date.now(); await page.goto(web.url);
    await page.evaluate(() => { const W = window.__w = { frames: 0, bad: [], start: null, read: {}, mark: null }; let n = 0, hooked = false;
      const tick = () => { const MD = window.Matchday; if (MD && MD.isoSprites && !hooked){ hooked = true; const g = MD.isoSprites.get; MD.isoSprites.get = function(k, v, d, p, f, spr){ if (spr >= 12) n++; return g.apply(this, arguments); }; }
        const now = performance.now(); if (MD && MD.isoAssets) for (const q of [12, 16, 24]) if (!W.read[q] && MD.isoAssets.planeState(q)==='ready') W.read[q] = Math.round(now); const v = window.__sm91 && window.__sm91.S.md && window.__sm91.S.md.viewer; if (v && v.playback && v.playback.state().playing){ if (W.start===null) W.start = now; W.frames++; if (n) W.bad.push([Math.round(now - (W.mark || W.start)), n]); } n = 0; requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await click('[data-a="setup"]'); const i = await page.$('.mgrname'); if (i) await i.fill('First'); await click('[data-a="start"]'); await sleep(400);
    if (await page.$('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
    await sleep(wait*1000); await click('[data-a="play"]'); await sleep(300); await page.click('[data-a="pm-watch"]'); await page.waitForFunction(() => window.__w.start!==null, null, { timeout: 90000 }); const at = ((Date.now() - t0)/1000).toFixed(1);
    const say = b => b.length? `${b.length} frames with generated men, from ${b[0][0]} to ${b[b.length-1][0]} ms` : 'none'; await sleep(8000*(SLOW > 1? 2 : 1)); let w = await page.evaluate(() => { const o = JSON.parse(JSON.stringify(window.__w)); window.__w.bad = []; window.__w.mark = performance.now(); return o; });
    let turn = ''; if (V.n!=='desktop'){ await page.setViewportSize({ width: V.h, height: V.w }); await sleep(8000*(SLOW > 1? 2 : 1)); turn = ' | turned in the match: ' + say((await page.evaluate(() => window.__w)).bad); }
    console.log(`${V.n}, ${wait} s on the club screen: match starts ${at} s after opening; ${say(w.bad)}${turn} | read at ms ${JSON.stringify(w.read)}`); await ctx.close(); }
  await browser.close(); web.close(); })().catch(e => { console.error(e); process.exit(1); });
