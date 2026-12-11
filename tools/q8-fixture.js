'use strict';
// Stage Q, Q8 (John, 11 December 2026, 17:00): "a simple way for me to reproduce and verify the original Q8 defect and its
// correction on my Galaxy ... I'd prefer not to have to play through an entire season". Makes a check copy of a built substitution
// preview: the game exactly as built, with the fenced store of tools/device-bench.js (it cannot touch any game of yours and sends
// nothing) and a small panel:
//   1. "Prepare the Q8 match": builds, in the page, the exact game of tools/q8-repro.js (seed 1994, one manager, the substitution
//      rules on), plays its 42 weeks (a few seconds) so that the last week of season 1 is played and the season turns, and finds
//      Arsenal v Manchester City. It lists the men of that match who have now left the game, confirms each is gone from the game's
//      list, and tries to build the match view: on Stage D's build this fails (the defect); on Q-a's it succeeds, and it lists how
//      each departed man is drawn (name and shirt number).
//   2. "Watch it": opens the match viewer on that match, as matchday would, so the four can be seen playing; the panel returns when
//      the viewer is closed.
//   node tools/q8-fixture.js <built substitution preview .html> <label> [out.html]   ->   sm91-q8-check-<label>.html
const fs = require('fs'), path = require('path');
const { HEAD } = require('./device-bench.js');
const [IN, LABEL, OUTARG] = process.argv.slice(2);
if (!IN || !LABEL){ console.error('usage: node tools/q8-fixture.js <built substitution preview .html> <label> [out.html]'); process.exit(2); }
const OUT = OUTARG || path.join(path.dirname(IN), `sm91-q8-check-${LABEL.replace(/[^A-Za-z0-9._-]/g, '')}.html`);
let html = fs.readFileSync(IN, 'utf8');
const BODY = `<div id="q8" style="position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;background:#101810;color:#e8f0e8;border:2px solid #f0b030;border-radius:8px;padding:8px;font:12px/1.35 monospace;max-height:70vh;overflow:auto">
<b>SM91 Q8 CHECK (${LABEL})</b>: a copy for checking; it keeps its own store and cannot touch your games.<br>
<button id="q8-prep" style="font:inherit;padding:6px 10px;margin-top:6px">1. Prepare the Q8 match</button> <button id="q8-watch" style="font:inherit;padding:6px 10px;margin-top:6px" disabled>2. Watch it</button>
<pre id="q8-out" style="white-space:pre-wrap;margin:6px 0 0"></pre></div>
<script>(function(){
  var out = document.getElementById('q8-out'), panel = document.getElementById('q8'), lines = [], say = function(s){ lines.push(s); out.textContent = lines.join('\\n'); };
  var sleep = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }, game = null, match = null;
  document.getElementById('q8-prep').onclick = async function(){
    this.disabled = true; lines = []; var A = window.__sm91, E = A.E, MD = window.Matchday;
    say('build ' + A.version + ' (${LABEL})');
    if (!E.CFG.SUBS.on){ say('This copy has the substitution rules off, so Q8 cannot arise in it. Use the substitution preview copy.'); return; }
    say('Building the game of tools/q8-repro.js (seed 1994, one manager) and playing season 1 to its end...');
    var st = E.newGame({ seed: 1994, managers: ['Probe'], gameId: 'freq-1994' }), last = null, t0 = performance.now();
    for (var w = 0; w < 42; w++){ var before = Object.assign({}, st.players); last = { ms: E.advanceWeek(st), before: before }; if (st.gameOver){ st.gameOver = null; st.sackOffer = null; } if (w % 6 === 5) await sleep(0); }
    say('42 weeks played in ' + Math.round(performance.now() - t0) + ' ms. The game is now in season ' + st.season + ', week ' + st.week + '.');
    match = last.ms.filter(function(m){ return /Arsenal/.test(m.home.name) && /Manchester C/.test(m.away.name); })[0];
    if (!match){ say('STOPPED: Arsenal v Manchester City was not among the last week\\'s matches.'); return; }
    say('The match: ' + match.home.name + ' ' + match.gH + '-' + match.gA + ' ' + match.away.name + ', week 42 of season 1 (the last week, played before the season turned).');
    var ids = {}; (match.S.slots || []).forEach(function(log){ log.forEach(function(e){ e[1].forEach(function(v){ ids[v[0]] = 1; }); }); });
    var gone = Object.keys(ids).map(Number).filter(function(id){ return !st.players[id]; });
    say('Men who played in it and have now left the game: ' + gone.length + ' (' + gone.map(function(id){ return last.before[id].name; }).join(', ') + ').');
    say('Each gone from the game\\'s list of players: ' + (gone.every(function(id){ return !st.players[id]; })? 'yes' : 'NO'));
    game = st; A.S.state = st; A.S.hasSave = false;
    try { var pres = MD.withTimeline(MD.capture(st, match, st.lastWeekInfo));
      var shown = gone.map(function(id){ var p = pres.players.filter(function(q){ return String(q.id) === String(id); })[0]; return p? (p.name || '(no name)') + ' No. ' + p.shirtNo : 'NOT IN THE PICTURE'; });
      say('Building the match view: SUCCEEDS. ' + pres.players.length + ' players drawn; the departed men are drawn as: ' + shown.join(', ') + '.');
      say('This is the corrected behaviour. Tap "2. Watch it" to see them play.');
    } catch(e){ say('Building the match view: FAILS (' + e.message + ').'); say('This is the defect, Q8: the viewer cannot draw a season\\'s last match after men in it have left the game. "2. Watch it" will show that the match cannot be opened.'); }
    document.getElementById('q8-watch').disabled = false; this.disabled = false;
  };
  document.getElementById('q8-watch').onclick = async function(){
    var A = window.__sm91, MD = window.Matchday; if (!game || !match) return;
    var v = MD.ui.previewMatch(game, match, null);
    if (!v){ say('Watch it: the match could not be opened (the defect).'); A.go('home'); return; }
    A.S.md.back = 'home'; panel.style.display = 'none';
    while (A.S.md){ await sleep(400); }
    panel.style.display = ''; say('Back from the viewer.');
  };
})();</script>`;
if (html.indexOf('<head>') < 0 || html.lastIndexOf('</body>') < 0){ console.error('not a built game page'); process.exit(1); }
html = html.replace('<head>', '<head>' + HEAD);
const at = html.lastIndexOf('</body>'); html = html.slice(0, at) + BODY + html.slice(at);
fs.writeFileSync(OUT, html); console.log('wrote ' + OUT + ' (' + (html.length/1e6).toFixed(2) + ' MB)');
