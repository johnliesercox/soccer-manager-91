'use strict';
// Stage Q, Q-b5c (UI10). John, 17 December 2026: "Please demonstrate that the same game, played from the same starting state with
// the same decisions, produces identical underlying results in the previous and new builds."
//
// Q-b5c moves the moment a week is played: from the tap on Play the match (the previous build) to the choice made on the Pre-match
// screen (this build). This tool plays the same three games, from the same starting state and with the same decisions, through each
// build's own screens, and after every week takes the fingerprint of the WHOLE game as it would be saved (every result, scorer, card,
// injury, table, balance, ledger entry and player, and in the rules-on game the game's own random numbers). The two builds must give
// the same fingerprint after every week.
//   node tools/qb5c-equivalence.js <a copy of the previous build> [--write]
//       <a copy of the previous build>: the repository as at the approved Q-b5b checkpoint, with its built game, and its rules-on
//       preview built there:   git archive c759ef6 | tar -x -C <dir>;  (cd <dir> && PREVIEW=subs python3 build.py)
//       --write: keep the previous build's fingerprints in tools/reference/qb5c-equivalence.json, for test-qb5c.js
// The three games (the eleven picked by the game's own selector each week; every decision made by the game's own functions):
//   one      one manager, Blackpool, 14 weeks. Decisions: week 2 the formation 4-3-3 and the plan Attacking with a High press; week 4 a
//            Good scout; week 5 a bank loan of 50,000; week 8 the formation 4-4-2 and the plan back to the middle; week 9 the ticket
//            price up by one pound. Followed by Instant result in odd weeks and by Watch the match (skipped to its end) in even weeks.
//   hot      two managers, 6 weeks. Decisions: the second manager plays Direct passing from week 2; the first takes a loan in week 3.
//   rules    the rules-on preview, one manager, Blackpool, 6 weeks, the two substitutes named in week 1. The first-half choice differs
//            by week: Keep the team; Straight to the team talk, then Keep the team there; Watch the first half, then the team talk.
// test-qb5c.js plays the same three games in the build under test and holds them to the kept fingerprints.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), REF = path.join(__dirname, 'reference', 'qb5c-equivalence.json');
const { boot } = require(path.join(ROOT, 'harness.js'));
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const seeded = seed => w => { let s = seed >>> 0; w.Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// the game as it would be saved, and the week's results in words (for a message when two builds part)
const print = H => { const A = H.app(), st = A.S.state; A.E.saveCurrent(st); const r = (st.lastSlim || []).map(m => `${m.h}-${m.a} ${m.gH}:${m.gA}`).join(' '); return { s: st.season, w: st.week, fp: sha(JSON.stringify(st)), results: sha(r), balance: st.clubs[st.userClub].balance }; };
const pickAll = H => { const A = H.app(), E = A.E, st = A.S.state; E.withManager(st, st.cur, s => { const u = s.clubs[s.userClub]; s.userSel = E.autoSelect(s, u, u.formation).map(x => x.p.id); s.euroSel = s.userSel.slice(); }); };
const put = async (H, g) => { const A = H.app(); A.S.state = g; A.S.hasSave = true; await A.save(); A.go('home'); await H.sleep(40); };
const home = async H => { for (let i = 0; i < 4; i++){ await H.settle(); if (H.has('[data-a="continue-week"]')) await H.click('[data-a="continue-week"]', 60); if (H.app().S.screen === 'home') break; } };

const GAMES = {
  async one(file, url){ const H = boot({ file, url, pre: seeded(1) }); await H.start(['John']); const A = H.app(), E = A.E; const g = E.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); g.managers[0].managerName = 'John'; await put(H, g); const out = [];
    for (let w = 1; w <= 14; w++){ const st = A.S.state, u = st.clubs[st.userClub];
      if (w === 2){ u.formation = '4-3-3'; E.setTactics(st, 'm', 1); E.setTactics(st, 'r', 1); } if (w === 4) E.setStaff(st, 'scout', 2); if (w === 5) E.takeLoan(st, 50000);
      if (w === 8){ u.formation = '4-4-2'; E.resetTactics(st); } if (w === 9) E.setTicketPrice(st, E.ticketOf(u) + 1);
      pickAll(H); await A.save(); A.go('home'); await H.sleep(20); await H.playWeek(w % 2? 'instant' : 'watch'); await home(H); out.push(print(H)); }
    if (H.errors.length) throw new Error('the page reported an error: ' + H.errors[0]); return out; },
  async hot(file, url){ const H = boot({ file, url, pre: seeded(2) }); await H.start(['John', 'Alex']); const A = H.app(), E = A.E; const g = E.newGame({ seed: 19911216, userClub: 52, managers: ['John', 'Alex'], gameId: 'qb5c' }); await put(H, g); const out = [];
    // (a game put in the page starts at its first manager's Home; from the second week on each turn begins at the hand-over screen)
    for (let w = 1; w <= 6; w++){ const st = A.S.state, n = st.managers.length;
      for (let i = 0; i < n; i++){ if (H.has('[data-a="taketurn"]')) await H.click('[data-a="taketurn"]', 60); await H.preseason(); if (st.cur === 1 && w === 2) E.setTactics(st, 'p', 1); if (st.cur === 0 && w === 3) E.takeLoan(st, 30000); pickAll(H); await A.save(); A.go('home'); await H.sleep(20); await H.ready(200); }
      for (let k = 0; k < 12 && !H.has('[data-a="nextround"]'); k++){ if (H.has('[data-a="taketurn"]')) await H.click('[data-a="taketurn"]', 60); await H.throughMatchday('instant'); }
      E.setCurrent(st, 0); out.push(print(H)); if (H.has('[data-a="nextround"]')) await H.click('[data-a="nextround"]', 80); }
    if (H.errors.length) throw new Error('the page reported an error: ' + H.errors[0]); return out; },
  async rules(file, url){ const H = boot({ file, url, pre: seeded(3) }); await H.start(['John']); const A = H.app(), E = A.E, S = A.S; if (!E.CFG.SUBS.on) throw new Error('not a rules-on preview: ' + file);
    const g = E.newGame({ seed: 19911216, userClub: 52, gameId: 'qb5c' }); g.managers[0].managerName = 'John'; await put(H, g); const out = [], HOW = ['keep', 'talk', 'watch', 'keep', 'talk', 'watch'];
    for (let w = 1; w <= 6; w++){ const st = S.state, u = st.clubs[st.userClub]; pickAll(H);
      if (w === 1){ const xi = E.buildXI(st, u, st.userSel, u.formation); u.subsPlan = { bench: E.autoBench(st, u, xi).map(p => p.id), planned: [], cover: null }; }
      await A.save(); A.go('home'); await H.sleep(20); await H.preseason(); await H.click('[data-a="play"]', 250);
      // the three first-half choices: on the Pre-match screen in this build, on the first-half screen (after Play had played the first halves) in the previous one
      const at = S.screen, sel = a => at === 'prematch'? `[data-a="pm-${a}"]` : `[data-a="sb-${a}"]`, how = HOW[w - 1];
      if (at === 'prematch' || at === 'htfirst'){
        if (how === 'keep') await H.click(sel('htkeep'), 400);
        else { if (how === 'talk') await H.click(sel('htskip'), 300);
          else { await H.click(sel('htwatch'), 300); await H.waitFor(() => S.md && S.md.viewer && S.md.viewer.playback, 'the first half to open', 20000); await H.click('[data-a="md-skip"]', 200); await H.waitFor(() => H.has('[data-a="md-fulltime"]'), 'the end of the first half', 20000); await H.click('[data-a="md-fulltime"]', 200); }
          await H.waitFor(() => S.screen === 'halftime', 'the team talk', 20000); await H.click('[data-a="sb-htseal"]', 400); }
        await H.waitFor(() => !S.state.weekStep && (H.has('[data-a="md-instant"]') || H.has('[data-a="md-continue"]')), 'the week settled', 20000); }
      await H.throughMatchday('instant'); await home(H); out.push(print(H)); }
    if (H.errors.length) throw new Error('the page reported an error: ' + H.errors[0]); return out; },
};
// the three games in one build: files = { game, preview }
// (Q-b5e: files.url, an address for the page, such as http://localhost/?rules=qb5d to play the build under the rules approved at Q-b5d)
async function play(files){ const out = {}; for (const k of Object.keys(GAMES)) out[k] = await GAMES[k](k === 'rules'? files.preview : files.game, files.url); return out; }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
module.exports = { play, same, REF, GAMES: Object.keys(GAMES) };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), dir = args.find(a => !a.startsWith('--')), write = args.includes('--write');
  if (!dir){ console.error('usage: node tools/qb5c-equivalence.js <a copy of the previous build> [--write]'); process.exit(2); }
  const OLD = { game: path.resolve(dir, 'soccer-manager-91.html'), preview: path.resolve(dir, 'soccer-manager-91-subs-preview.html') }, NEW = { game: path.join(ROOT, 'soccer-manager-91.html'), preview: path.join(ROOT, 'soccer-manager-91-subs-preview.html') };
  for (const f of [OLD.game, OLD.preview, NEW.game, NEW.preview]) if (!fs.existsSync(f)){ console.error('missing: ' + f); process.exit(2); }
  const ver = f => (fs.readFileSync(f, 'utf8').match(/const APP_VERSION = '([^']+)'/) || [])[1];
  console.log(`previous build ${ver(OLD.game)}   this build ${ver(NEW.game)}`);
  const a = await play(OLD), b = await play(NEW); let bad = 0;
  for (const k of Object.keys(a)){ const n = a[k].length, firstOff = a[k].findIndex((x, i) => !same(x, b[k][i]));
    console.log(`${k.padEnd(6)} ${n} weeks: ${firstOff < 0 && b[k].length === n? 'the whole game the same after every week' : 'DIFFERENT from week ' + (firstOff + 1)}  (after the last week: season ${a[k][n - 1].s} week ${a[k][n - 1].w}, balance ${a[k][n - 1].balance}, fingerprint ${a[k][n - 1].fp} and ${b[k][b[k].length - 1].fp})`);
    if (firstOff >= 0 || b[k].length !== n){ bad++; if (firstOff >= 0) console.log('   previous ' + JSON.stringify(a[k][firstOff]) + '\n   this     ' + JSON.stringify(b[k][firstOff])); } }
  if (write && !bad){ fs.writeFileSync(REF, JSON.stringify({ what: 'the fingerprint of the whole game after every week of three games, as played through the screens of the previous build (tools/qb5c-equivalence.js)', previous: { version: ver(OLD.game), commit: 'c759ef6' }, games: a }, null, 1) + '\n'); console.log('kept in ' + path.relative(ROOT, REF)); }
  console.log(bad? `\n${bad} GAMES DIFFER` : '\nthe same game with the same decisions gives the same underlying results in both builds');
  process.exit(bad? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
