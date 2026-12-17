// ============================================================================
//  The default build, verified (Milestone 4, close of Stage R, 4 December 2026)
//  John: "Please verify the default Blender-only development build before
//  beginning Stage B, including its offline functionality, performance, memory
//  consumption and save compatibility."
//
//    node tools/blender-library/verify-build.js <the Blender build's index.html> <a painted build's index.html> [out.json]
//    (python3 build.py makes the first; ISO_STYLES=E python3 build.py, in a copy, the second; needs playwright)
//
//  1. Offline: the Blender build is opened from the file itself with the network
//     switched off. A new game is started and a match watched; every player
//     picture must come from the Blender library; the page is closed, opened
//     again, still offline, and the game continued.
//  2. Saves: a game is started in the painted build and saved by it. The Blender
//     build, on the same address, is then opened: it must offer to continue, the
//     saved game must be the same game (the same text, to the byte, until
//     something is played), a match must play, and what it then saves must be in
//     the same format.
//  Performance and memory are read by tools/phone-probe.js, which says how many
//  pictures are kept ready and what they hold.
// ============================================================================
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const BLENDER = path.resolve(process.argv[2]), PAINTED = path.resolve(process.argv[3]), OUT = process.argv[4] || '';
const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = { checks: [] }; let fails = 0;
const ok = (c, m, extra) => { out.checks.push({ ok: !!c, what: m, detail: extra }); if (!c) fails++; console.log((c? 'ok   ' : 'FAIL ') + m + (extra? ' (' + extra + ')' : '')); };
const server = http.createServer((req, res) => { const p = req.url.split('?')[0]; const f = p.startsWith('/painted')? PAINTED : p.startsWith('/blender')? BLENDER : null; if (!f){ res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': 'text/html' }); fs.createReadStream(f).pipe(res); });
async function newGame(page, name){
  const click = async (sel, ms = 200) => { await page.click(sel); await sleep(ms); }; const has = sel => page.$(sel).then(x => !!x);
  await sleep(600); if (await has('[data-a="whatsnew"]')){ await click('[data-a="whatsnew"]', 250); await click('[data-a="title"]', 250); }
  await click('[data-a="setup"]', 200); const ins = await page.$$('.mgrname'); if (ins[0]) await ins[0].fill(name); await click('[data-a="start"]', 500);
  if (await has('[data-a="preseason"]')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); }
}
const players = page => page.evaluate(() => { const A = window.Matchday.isoAssets; return { style: A.getStyle(), made: A.built(), fromLibrary: A.libBuilt(), held: A.held(), label: (document.body.textContent.match(/1\.8\.0-matchday\w+/) || [''])[0] }; });
(async () => {
  const browser = await chromium.launch(); const phone = { viewport: { width: 384, height: 692 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
  // ---- 1. offline, from the file ----
  { const ctx = await browser.newContext(phone); await ctx.setOffline(true); const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    // (Stage Q, Q-b5c (UI10; John, 17 December 2026): in this file Watch the match is pressed on the Pre-match screen that Play now opens, not on the Matchday screen)
    await page.goto('file://' + BLENDER); await newGame(page, 'Offline'); await page.click('[data-a="play"]'); await sleep(400); await page.click('[data-a="pm-watch"]'); await sleep(9000);
    const p = await players(page); out.offline = p;
    ok(errors.length === 0, 'offline, opened from the file with the network off: a new game starts and a match plays with no error', errors.slice(0, 2).join(' | '));
    ok(p.style === 'D' && p.made > 200 && p.fromLibrary === p.made, 'offline: every player picture came from the Blender library', `${p.fromLibrary} of ${p.made}; ${p.held.pictures} kept ready, ${(p.held.bytes/1e6).toFixed(1)} MB`);
    const saved = await page.evaluate(() => (localStorage.getItem('sm91-save') || '').length);
    await page.goto('file://' + BLENDER); await sleep(800); const cont = await page.$('[data-a="continue"]');
    ok(saved > 1000 && !!cont, 'offline: the game was saved on the device, and after closing and opening the file again, still offline, it offers to continue', saved + ' characters saved');
    if (cont){ await cont.click(); await sleep(500); ok((await page.evaluate(() => document.body.textContent.includes('Offline'))) && errors.length === 0, 'offline: the continued game is the one that was being played (its manager is there)'); }
    await ctx.close(); }
  // ---- 2. a save made by the painted build, continued in the Blender build ----
  { await new Promise(r => server.listen(0, '127.0.0.1', r)); const URL = `http://127.0.0.1:${server.address().port}/`;
    const ctx = await browser.newContext(phone); await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()), r => r.abort());   // (Q-b5c: any request to another host is refused, as in every other browser tool; part 1 above is offline already)
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(URL + 'painted/'); await newGame(page, 'Painted'); await page.click('[data-a="play"]'); await sleep(400); await page.click('[data-a="pm-watch"]'); await sleep(3000);
    // the painted build then closes, opens and continues its own game, so that both builds are read after the same steps
    // (on continuing, the game's own loading adds an empty roll of honour to a first-season game: every build has always done so)
    await page.goto(URL + 'painted/'); await sleep(800); await page.click('[data-a="continue"]'); await sleep(600);
    if (await page.$('[data-a="play"]')){ await page.click('[data-a="play"]'); await sleep(400); if (await page.$('[data-a="pm-watch"]')){ await page.click('[data-a="pm-watch"]'); await sleep(3000); } }
    const pp = await players(page); const before = await page.evaluate(() => localStorage.getItem('sm91-save'));
    // the game packs a long save (gzip, then base64, marked 'gz:'): unpack it the way the game does before reading it
    const unpack = s => s && s.startsWith('gz:')? require('zlib').gunzipSync(Buffer.from(s.slice(3), 'base64')).toString('utf8') : s;
    const shape = s => { try { const j = JSON.parse(unpack(s)); return 'format ' + (j.v !== undefined? j.v : j.version !== undefined? j.version : j.format) + ': ' + Object.keys(j).sort().join(','); } catch(e){ return 'not readable: ' + String(s).slice(0, 40); } };
    await page.goto(URL + 'blender/'); await sleep(800); const onLoad = await page.evaluate(() => localStorage.getItem('sm91-save')); const cont = await page.$('[data-a="continue"]');
    ok(pp.style === 'E' && before && before.length > 1000, 'a game started and saved by the painted build', before? before.length + ' characters' : 'nothing saved');
    ok(!!cont && onLoad === before, 'the Blender build, opened on the same saved game, offers to continue and has not altered it: the same text to the byte');
    if (cont){ await cont.click(); await sleep(600); const named = await page.evaluate(() => document.body.textContent.includes('Painted'));
      ok(named && errors.length === 0, 'the Blender build continues the painted build\'s game (its manager is there) with no error', errors.slice(0, 2).join(' | '));
      if (await page.$('[data-a="play"]')){ await page.click('[data-a="play"]'); await sleep(400); if (await page.$('[data-a="pm-watch"]')){ await page.click('[data-a="pm-watch"]'); await sleep(6000); } }
      const bp = await players(page); const after = await page.evaluate(() => localStorage.getItem('sm91-save')); out.saves = { painted: pp, blender: bp, shapeBefore: shape(before), shapeAfter: shape(after) };
      ok(bp.style === 'D' && bp.fromLibrary === bp.made && bp.made > 100, 'in the continued game the match is drawn from the Blender library alone', `${bp.fromLibrary} of ${bp.made}`);
      ok(shape(after) === shape(before) && !shape(after).startsWith('not readable') && errors.length === 0, 'what the Blender build then saves has the same format and the same parts as what the painted build saved', shape(after).slice(0, 110)); }
    await ctx.close(); server.close(); }
  await browser.close(); out.failures = fails; if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(fails? `${fails} FAILURES` : 'THE DEFAULT BUILD IS VERIFIED'); process.exit(fails? 1 : 0);
})();
