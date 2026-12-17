'use strict';
// Headless harness: boots the built game in jsdom and offers helpers to click through it.
const fs = require('fs');
const { JSDOM } = require('jsdom');
function boot(opts={}){
  // opts.dev (Stage Q, Q-b5a, UI04; John, 16 December 2026): the development file, for a suite that uses the development tools. The
  // customer game, which every other suite opens, has none of them (build.py; test-dev-split.js).
  const html = fs.readFileSync(opts.file||(opts.dev? 'soccer-manager-91-dev.html' : 'soccer-manager-91.html'),'utf8');
  const errors = [];
  const sent = [];
  const dom = new JSDOM(html, { url: opts.url||'http://localhost/', runScripts:'dangerously', pretendToBeVisual:true, beforeParse(w){
    w.matchMedia = () => ({ matches: !!opts.reduced });
    if (!opts.realCanvas){ const noop = () => {}; const ctx = new Proxy({}, { get: (t, k) => (k==='canvas'? null : noop) }); w.HTMLCanvasElement.prototype.getContext = function(){ return ctx; }; }
    // jsdom never loads an image: fail them at once so the match viewer does not wait for painted art that cannot arrive
    if (!opts.realImages){ w.Image = class { set src(v){ this._src = v; setTimeout(() => { if (this.onerror) this.onerror(new Error('no images in the harness')); }, 0); } get src(){ return this._src; } }; }
    w.console.error = (...a) => errors.push(a.join(' '));
    if (opts.capture){ delete w.navigator.sendBeacon; w.fetch = (url, o) => { sent.push({ url, body: o && o.body }); return Promise.resolve({ ok:true, status:200, json:()=>Promise.resolve(opts.fetchReply||{ok:true, rows:[]}), text:()=>Promise.resolve('{}') }); }; }
    if (opts.pre) opts.pre(w);
  }});
  const w = dom.window, d = w.document;
  w.addEventListener('error', e => errors.push('window error: '+e.message));
  const sleep = ms => new Promise(r=>setTimeout(r,ms));
  const text = () => d.querySelector('#main').textContent.replace(/\s+/g,' ').trim();
  const hdr = () => d.querySelector('#hdr').textContent.replace(/\s+/g,' ').trim();
  const act = () => d.querySelector('#act').textContent.replace(/\s+/g,' ').trim();
  const has = s => !!d.querySelector(s);
  const click = async (s, ms=40) => { const el = d.querySelector(s); if (!el) throw new Error('no '+s+' on: '+text().slice(0,200)); el.click(); await sleep(ms); };
  const toast = () => d.querySelector('#toast').textContent;
  // Stage Q, Q-a (John, 11 December 2026): wait for the screen state a check needs, not a fixed time. Resolves with the milliseconds it
  // took; rejects, naming what it waited for and what was on the screen, if that state has not come within the ceiling (a screen that
  // never appears, or shows the wrong thing, still fails).
  const waitFor = async (cond, what, ms=8000) => { const t0 = Date.now(); for (;;){ let v = false; try { v = cond(); } catch(e){}
    if (v) return Date.now() - t0;
    if (Date.now() - t0 > ms) throw new Error('timed out after ' + ms + ' ms waiting for ' + (what || 'a screen state') + '; on screen ' + ((w.__sm91 && w.__sm91.S && w.__sm91.S.screen) || '?') + ': ' + text().slice(0, 160));
    await sleep(10); } };
  const app = () => w.__sm91;
  const api = { w, d, sleep, text, hdr, act, has, click, toast, errors, sent, app, waitFor,
    async start(names, mode){ await sleep(100); await click('[data-a="setup"]', 60); if (names && names.length>1){ await click(`[data-a="setupcount"][data-n="${names.length}"]`, 50); } if (mode && has(`[data-a="mode"][data-m="${mode}"]`)) await click(`[data-a="mode"][data-m="${mode}"]`, 40); const ins = d.querySelectorAll('.mgrname'); (names||['Tester']).forEach((n,i)=>{ if (ins[i]) ins[i].value = n; }); await click('[data-a="start"]', 200); },
    async preseason(){ if (has('[data-a="preseason"]') && act().includes('Pre-season')){ await click('[data-a="preseason"]'); await click('[data-a="sponsor"]'); await click('[data-a="tickets"][data-m="12"]'); await click('[data-a="home"]'); } },
    // matchday screens after a week resolves: Instant (default) or Watch + Skip
    async throughMatchday(mode){
      for (let i=0;i<8;i++){
        if (has('[data-a="md-watch"]')){ if (mode==='watch'){ await click('[data-a="md-watch"]', 80); if (has('[data-a="md-skip"]')) await click('[data-a="md-skip"]', 80); if (has('[data-a="md-fulltime"]')) await click('[data-a="md-fulltime"]', 40); } else await click('[data-a="md-instant"]', 40); }
        if (has('[data-a="md-continue"]')) await click('[data-a="md-continue"]', 40);
        if (!has('[data-a="md-watch"]') && !has('[data-a="md-continue"]')) break;
      }
    },
    // Stage Q, Q-b5c (UI10; John, 17 December 2026: the change to the match commitment point "requires amendments to approximately
    // thirty existing test and tool files. Please document those changes and ensure that they simply accommodate the revised
    // navigation flow, without weakening the existing tests or acceptance criteria"). Until Q-b5c, Play the match on Home played the
    // week and the Matchday screen then asked how to follow the match. Now Play the match opens the Pre-match screen, and the week is
    // played by the choice made there. kickOff presses Play and then that choice:
    //   a one-manager game      'watch' Watch the match, anything else Instant result (each goes straight to the match or its result);
    //   a hot-seat game         Ready for kick-off;
    //   the rules-on preview    'htwatch' Watch the first half, 'htskip' Straight to the team talk, 'htkeep' Keep the team (the default).
    // A week with no match has no Pre-match screen and is played by Play itself, as before. It returns what it pressed there, or null.
    async kickOff(how, ms=150){
      if (!has('[data-a="play"]')) throw new Error('no play button on: '+text().slice(0,150)+' | act: '+act());
      await click('[data-a="play"]', 60);
      if (app().S.screen!=='prematch'){ await sleep(Math.max(0, ms-60)); return null; }
      const a = has('[data-a="ready"]')? 'ready' : has('[data-a="pm-instant"]')? (how==='watch'? 'pm-watch' : 'pm-instant') : has('[data-a="pm-htkeep"]')? (how==='htwatch' || how==='htskip'? 'pm-'+how : 'pm-htkeep') : null;
      if (!a) throw new Error('nothing on the Pre-match screen plays the week: '+act());
      await click(`[data-a="${a}"]`, ms);
      // (Watch the match now plays the week first, so the match opens a moment later than it did after the Matchday screen's Watch: waited for, not given a fixed time)
      if (a==='pm-watch') await waitFor(() => { const md = app().S.md, v = md && md.viewer; return !!(v && v.playback) || app().S.screen==='matchresult'; }, 'the match to open', 15000);
      return a; },
    // the hot-seat manager at the controls says he is ready: with no game this week the Ready button is on Home, as before; with a game,
    // Play the match and then Ready for kick-off on the Pre-match screen (Q-b5c). canReady: one of the two is there to press.
    canReady(){ return has('[data-a="ready"]') || (has('[data-a="play"]') && app().S.state.managers.filter(m=>!m.retired).length>1); },
    async ready(ms=150){ if (has('[data-a="ready"]')){ await click('[data-a="ready"]', ms); return; } await api.kickOff('ready', ms); },
    // (Q-b5c: Play, then the Pre-match choice. After Watch the match is open, and it is skipped to its result as throughMatchday does.)
    async playWeek(mode){ await api.preseason(); const m = mode||opts.matchday, a = await api.kickOff(m==='watch'? 'watch' : undefined);
      if (a==='pm-watch'){ if (has('[data-a="md-skip"]')) await click('[data-a="md-skip"]', 80); if (has('[data-a="md-fulltime"]')) await click('[data-a="md-fulltime"]', 40); }
      await api.throughMatchday(m); if (has('[data-a="continue-week"]')) await click('[data-a="continue-week"]', 60); },
    async settle(){ // clear review / sacked / job-offer screens back to home
      for (let i=0;i<4;i++){
        await api.throughMatchday(opts.matchday);
        if (has('[data-a="acceptjob"]')) await click('[data-a="declinejob"]');
        if (has('[data-a="newseason"]')) await click('[data-a="newseason"]', 60);
        if (has('[data-a="takesack"]')) await click('[data-a="takesack"]', 60);
        if (has('[data-a="nextround"]')) await click('[data-a="nextround"]', 60);
        if (has('[data-a="back"]') && text().startsWith("Managers' table")) await click('[data-a="back"]', 60);
      }
    },
    async playSeasons(n){ const st = app().S.state; const target = st.season + n; let guard = 0; while (app().S.state.season < target && guard++ < 60*n){ await api.settle(); if (!has('[data-a="play"]') && !has('[data-a="preseason"]')){ await api.settle(); } if (has('[data-a="play"]') || has('[data-a="preseason"]')) await api.playWeek(); else await sleep(20); } await api.settle(); },
  };
  return api;
}
module.exports = { boot };
