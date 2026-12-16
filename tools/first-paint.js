'use strict';
// Stage Q, Q-b5, the scope review (UI01): what the page shows before its script has run, and once it has. READ ONLY.
// The game is one file of some sixteen megabytes; its script is most of that. Until the script has been read the page is the bare
// <body> of ui.html, in the colours of the base stylesheet. This prints the background and what is on the page at both moments.
//   SM91_PLAYWRIGHT=<path to the playwright module> SM91_FILE=soccer-manager-91.html node tools/first-paint.js [--shots <dir>]
// No request leaves the machine: the page is a local file, and anything else is refused.
const path = require('path');
const { chromium } = require(process.env.SM91_PLAYWRIGHT || 'playwright');
const FILE = 'file://' + path.resolve(__dirname, '..', process.env.SM91_FILE || 'soccer-manager-91.html');
const shots = process.argv.includes('--shots')? process.argv[process.argv.indexOf('--shots') + 1] : null;
(async () => {
  const browser = await chromium.launch();
  for (const js of [false, true]){
    const ctx = await browser.newContext({ viewport: { width: 384, height: 824 }, deviceScaleFactor: 1, javaScriptEnabled: js });
    await ctx.route(u => !/^file:/.test(u.toString()), route => route.abort());
    const page = await ctx.newPage();
    await page.goto(FILE, { waitUntil: js? 'load' : 'domcontentloaded' });
    if (js) await page.waitForTimeout(400);
    const r = await page.evaluate(() => ({ background: getComputedStyle(document.body).backgroundColor, bodyClass: document.body.className, themeColor: (document.querySelector('meta[name="theme-color"]') || {}).content, words: document.getElementById('main').innerText.replace(/\s+/g, ' ').slice(0, 48) }));
    console.log(js? 'once the script has run:  ' : 'before the script has run:', JSON.stringify(r));
    if (shots) await page.screenshot({ path: path.join(shots, 'first-paint-' + (js? 'after' : 'before') + '.png') });
    await ctx.close();
  }
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
