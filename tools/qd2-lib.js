'use strict';
// Stage Q, Q-d2: what the browser checks share (tools/qd2-*.js, John, 23 December 2026, MATCHDAY-STAGE-Q-D1-APPROVAL.md, section 9).
// NOT PART OF THE GAME. A server on 127.0.0.1 whose files can be swapped for another build's at the same address, or made to fail or hang;
// a phone-sized Chromium that refuses every request to any other host, with the usage counts and the ladder off; and readers of the
// saved games as the browser really holds them.
const path = require('path'), fs = require('fs'), http = require('http'), zlib = require('zlib'), os = require('os'); const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const FILES = ['index.html', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
// o.dir: the build served; o.mode: 'ok', 'hang' (accepts and never answers), 'error' (503), 'cut' (half the file, then the line drops), or a function (path) => mode
async function site(dir){ const o = { dir, mode: 'ok', hits: 0, extra: {}, held: [] };
  const server = http.createServer((req, res) => { o.hits++; let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const m = typeof o.mode === 'function' ? o.mode(p) : o.mode;
    if (m === 'hang'){ o.held.push(res); return; } if (m === 'error'){ res.writeHead(503); res.end('unavailable'); return; }
    let d = o.dir; for (const k in o.extra) if (p.startsWith(k)){ d = o.extra[k]; p = p.slice(k.length - 1); } const f = path.join(d, p); if (!FILES.includes(path.basename(f)) || !fs.existsSync(f)){ res.writeHead(404); res.end('no'); return; }
    const b = fs.readFileSync(f); res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Content-Length': b.length }); if (m === 'cut'){ res.write(b.subarray(0, b.length >> 1)); setTimeout(() => res.destroy(), 50); return; } res.end(b); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); o.url = `http://127.0.0.1:${server.address().port}/`; o.close = () => { o.held.forEach(r => { try { r.destroy(); } catch (e){} }); server.closeAllConnections && server.closeAllConnections(); server.close(); }; return o; }
const PHONE = { viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true };
const T = { n: 0, bad: 0, outside: 0 }; const ok = (c, m) => { T.n++; if (!c) T.bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); return c; }; const note = m => console.log('     ' + m);
// seed: the page's Math.random becomes a fixed stream, so that two runs can be compared
async function dress(ctx, seed){ await ctx.route(u => !/^http:\/\/127\.0\.0\.1[:/]/.test(u.toString()) && !/^(blob|data|file):/.test(u.toString()), r => { T.outside++; r.abort(); });
  await ctx.addInitScript(seed => { try { localStorage.setItem('sm91-analytics', 'off'); localStorage.setItem('sm91-ladder', 'off'); localStorage.setItem('sm91-nick-skipped', '1'); } catch (e){}
    if (seed !== null){ let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__reseed = s => { a = s >>> 0; }; } }, seed === undefined ? null : seed); return ctx; }
async function phone(browser, seed, more){ return dress(await browser.newContext(Object.assign({}, PHONE, more)), seed); }
const COMMITS = new Set('buy accept reject bid list unlist signfree contract letgo promote academy sponsor tickets loan repay safety build takesack walkaway acceptjob declinejob start saveslot loadslot keepfirst stalekeep staleload staletitle rc-squads rc-stay rc-accept rc-play rc-done rc-keep retire quit resign release releasereserve delslot delkept'.split(' '));
function hands(page){ const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|ERR_FAILED|status of 503/.test(m.text())) errors.push('console: ' + m.text()); });
  const h = { page, errors }; h.has = s => page.$(s).then(x => !!x); h.text = () => page.evaluate(() => document.body.innerText); h.screen = () => page.evaluate(() => window.__sm91.S.screen);
  // Since the corrections of 23 December 2026 (Q50, Q52) the game does not take a second committing tap within 0.6 seconds of the last. These
  // hands are a person's: they wait that long between two of them. (Whether the game holds back a finger that does not is test-qd2-taps.js.)
  h.last = 0; h.gap = 640; h.click = async (s, ms = 90) => { const m = /data-a="([a-z-]+)"/.exec(s), c = !!m && COMMITS.has(m[1]); if (c) await sleep(Math.max(0, h.last + h.gap - Date.now())); await page.click(s, { timeout: 8000 }); if (c) h.last = Date.now() + 40; await sleep(ms); }; h.a = (a, ms) => h.click(`[data-a="${a}"]`, ms);
  h.open = async url => { await page.goto(url); await page.waitForFunction(() => window.__sm91 && window.__sm91.S.screen === 'title' && !!document.querySelector('[data-a="setup"]'), null, { timeout: 60000 }); };
  // the game in hand, as text (without the parts a save leaves out)
  h.game = () => page.evaluate(() => { const st = window.__sm91.S.state; if (!st) return null; window.__sm91.E.saveCurrent(st); const c = Object.assign({}, st, { lastResults: null, lastWeek: null }); c.clubs = st.clubs.map(x => Object.assign({}, x, { xi: null })); return JSON.stringify(c); }).then(x => x && JSON.parse(x));
  h.put = json => page.evaluate(j => { const { S, E, go } = window.__sm91; S.state = E.restore(JSON.parse(j)); S.hasSave = true; S.fresh = false; S.found = null; S.stale = null; S.pendingReview = false; S.results = null; go('home'); }, json);
  h.home = async () => { for (let i = 0; i < 6; i++){ if (await h.has('[data-a="taketurn"]')) await h.a('taketurn'); else if (await h.screen() === 'home') return true; else if (await h.has('[data-nav="home"]') && await page.isVisible('[data-nav="home"]')) await h.click('[data-nav="home"]'); else if (await h.has('[data-a="home"]')) await h.a('home'); else await page.evaluate(() => window.__sm91.go('home')); } return await h.screen() === 'home'; };
  h.saves = async () => { if (await h.screen() !== 'title') await h.home(); await h.a('saves', 150); };
  h.saveAs = async name => { await h.saves(); await page.fill('#slotname', name); await h.a('saveslot', 250); const t = await page.evaluate(() => document.querySelector('#toast').textContent); return t; };
  h.slots = () => page.evaluate(() => JSON.parse(localStorage.getItem('sm91-slots') || '[]')); h.store = () => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  h.loadSlot = async id => { await h.saves(); await h.click(`[data-a="loadslot"][data-i="${id}"]`, 500); };
  // one week through the screens, at once; answers false when there is nothing to play (sacked, retired)
  h.pre = async () => { if (await h.has('[data-a="taketurn"]')) await h.a('taketurn'); if (await h.has('[data-a="afterreview"]')) await h.a('afterreview'); if (await h.has('[data-a="preseason"]')){ await h.a('preseason'); if (await h.has('[data-a="sponsor"]')) await h.a('sponsor'); if (await h.has('[data-a="tickets"][data-m="12"]')) await h.click('[data-a="tickets"][data-m="12"]'); if (await h.has('[data-a="home"]')) await h.a('home'); } };
  h.matchday = async () => { for (let i = 0; i < 40; i++){ if (await h.has('[data-a="taketurn"]') && await page.evaluate(() => !!(window.__sm91.S.md && window.__sm91.S.md.passing))) await h.a('taketurn'); else if (await h.has('[data-a="md-instant"]')) await h.a('md-instant'); else if (await h.has('[data-a="md-continue"]')) await h.a('md-continue'); else break; } };
  h.week = async () => { const w = () => page.evaluate(() => { const s = window.__sm91.S.state; return s.season * 100 + s.week; }); const w0 = await w();
    for (let i = 0; i < 60; i++){ if (await w() !== w0) break; if (await h.has('[data-a="pm-instant"]')) await h.a('pm-instant', 250); else if (await h.has('[data-a="taketurn"]')) await h.a('taketurn'); else { await h.pre(); if (await h.has('[data-a="ready"]')) await h.a('ready', 200); else if (await h.has('[data-a="play"]')) await h.a('play', 250); else await page.evaluate(() => window.__sm91.go('home')); } }
    await h.matchday(); if (await h.has('[data-a="continue-week"]')) await h.a('continue-week', 150); if (await h.has('[data-a="nextround"]')) await h.a('nextround', 200); return await w() !== w0; };
  return h; }
const unpack = raw => { if (!raw) return null; const t = raw.startsWith('gz:') ? zlib.gunzipSync(Buffer.from(raw.slice(3), 'base64')).toString('utf8') : raw; return JSON.parse(t); }; const pack = json => 'gz:' + zlib.gzipSync(Buffer.from(json, 'utf8')).toString('base64');
// every value the old game held is in the new one with the same value; answers what differs, and what was added
const SKIP = new Set(['.v', '.app', '.lastResults', '.lastWeek']);
function kept(a, b){ const bad = [], added = {}; let n = 0; const go = (a, b, at) => { if (SKIP.has(at)) return; if (a === null || typeof a !== 'object' || b === null || typeof b !== 'object'){ n++; if (a !== b) bad.push(`${at}: ${JSON.stringify(a)} is now ${JSON.stringify(b)}`.slice(0, 160)); return; }
    if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length){ bad.push(`${at}: ${a.length} entries, now ${b.length}`); return; } for (const k in a) k in b ? go(a[k], b[k], at + '.' + k) : SKIP.has(at + '.' + k) || bad.push(`${at}.${k} is gone`); for (const k in b) if (!(k in a)){ const q = (at + '.' + k).replace(/\.\d+/g, '.#'); added[q] = (added[q] || 0) + 1; } }; go(a, b, ''); return { bad, added, n }; }
const done = name => { console.log(`${name}: ${T.n - T.bad} passed, ${T.bad} failed; requests to other hosts refused: ${T.outside}`); process.exit(T.bad ? 1 : 0); };
module.exports = { ROOT, sleep, site, phone, dress, hands, ok, note, T, unpack, pack, kept, done, chromium, PHONE, fs, path, os };
