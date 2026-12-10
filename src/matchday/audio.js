// ============================================================================
//  Matchday: audio
//  Synthesised whistle and crowd using WebAudio only (no files to cache, no
//  licences). Off by default; the choice persists in localStorage. Every
//  node is created lazily on the first user gesture so autoplay rules are
//  respected, and stop() tears everything down when the viewer closes.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  const KEY = 'sm91-matchday-sound';
  let ctx = null, crowd = null, crowdGain = null, enabled = false, loaded = false;

  function load(){ if (loaded) return; loaded = true; try { enabled = root.localStorage.getItem(KEY)==='on'; } catch(e){ enabled = false; } }
  function save(){ try { root.localStorage.setItem(KEY, enabled? 'on' : 'off'); } catch(e){} }
  function ac(){
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); } catch(e){ ctx = null; }
    return ctx;
  }
  function noiseBuffer(c, seconds){
    const n = Math.floor(c.sampleRate*seconds), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i=0;i<n;i++){ const w = Math.random()*2-1; last = (last + 0.02*w)/1.02; d[i] = last*3.5; }   // brown-ish noise
    return buf;
  }
  function startCrowd(){
    const c = ac(); if (!c || crowd) return;
    crowd = c.createBufferSource(); crowd.buffer = noiseBuffer(c, 4); crowd.loop = true;
    const filt = c.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = 420; filt.Q.value = 0.5;
    crowdGain = c.createGain(); crowdGain.gain.value = 0.0001;
    crowd.connect(filt); filt.connect(crowdGain); crowdGain.connect(c.destination);
    crowd.start();
    crowdGain.gain.setTargetAtTime(0.09, c.currentTime, 0.8);
  }
  function stopCrowd(){ if (!crowd) return; try { crowdGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2); const s = crowd; setTimeout(()=>{ try { s.stop(); } catch(e){} }, 600); } catch(e){} crowd = null; crowdGain = null; }
  function beep(freq, when, dur, gain){
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(freq, when); o.frequency.linearRampToValueAtTime(freq*1.02, when+dur);
    g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(gain, when+0.02); g.gain.exponentialRampToValueAtTime(0.0001, when+dur);
    o.connect(g); g.connect(c.destination); o.start(when); o.stop(when+dur+0.05);
  }
  const A = {
    get enabled(){ load(); return enabled; },
    setEnabled(on){ load(); enabled = !!on; save(); if (!enabled) stopCrowd(); else if (A.live) startCrowd(); },
    live: false,
    // a match is being watched: crowd murmur on (if enabled)
    start(){ load(); A.live = true; if (enabled){ const c = ac(); if (c && c.state==='suspended') c.resume(); startCrowd(); } },
    stop(){ A.live = false; stopCrowd(); },
    whistle(kind){ load(); if (!enabled) return; const c = ac(); if (!c) return; const t = c.currentTime;
      if (kind==='end'){ beep(2200, t, 0.35, 0.12); beep(2200, t+0.4, 0.35, 0.12); beep(2300, t+0.8, 0.7, 0.12); }
      else beep(2200, t, 0.45, 0.12); },
    goal(){ load(); if (!enabled) return; const c = ac(); if (!c) return; if (crowdGain){ const t = c.currentTime; crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setTargetAtTime(0.5, t, 0.08); crowdGain.gain.setTargetAtTime(0.09, t+1.8, 0.9); } },
    // Stage D, D-b: while the referee asks his linesman, a murmur round the ground for so many real seconds, then back as it was
    murmur(seconds){ load(); if (!enabled || !crowdGain) return; const t = ctx.currentTime; crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setTargetAtTime(0.15, t, 0.4); crowdGain.gain.setTargetAtTime(0.09, t + Math.max(0.5, seconds||2), 0.6); },
    chance(k){ load(); if (!enabled || !crowdGain) return; const t = ctx.currentTime, x = (k===undefined || k===null)? 1 : Math.max(0.5, Math.min(1.7, k)); crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setTargetAtTime(0.09 + 0.13*x, t, 0.1); crowdGain.gain.setTargetAtTime(0.09, t + 0.45 + 0.35*x, 0.35 + 0.25*x); },   // (Stage D, D-c: k, how big the chance was: a speculative shot draws less, a big chance a long rising roar)
    // Stage B2, a direct free kick given: the referee's whistle for the foul; the crowd falls quiet while the wall is set and the
    // ball placed, and the noise builds through the last moments before the kick (the kick's own sound, a goal, a save or the
    // woodwork, takes over from there). inRunUp and toKick: real seconds from now to the run-up and to the kick.
    freeKick(inRunUp, toKick){ load(); if (!enabled) return; const c = ac(); if (!c) return; const t = c.currentTime; beep(2200, t, 0.3, 0.1);
      if (inRunUp > 0.6) beep(2250, t + Math.max(0.6, inRunUp - 0.5), 0.25, 0.08);                  // and his whistle for the kick to be taken
      if (crowdGain){ const g = crowdGain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.045, t + 0.6, 0.7);
        const from = t + Math.max(1.0, toKick - 1.8); g.setTargetAtTime(0.17, from, 0.7); } },
    // Stage B3, a penalty given: the referee's long blast, the crowd's roar at the decision dying away while the players
    // gather, near silence while the ball is placed and the taker waits, the whistle, and the noise rising through the
    // run-up (the kick's own sound, a goal, a save or the woodwork, takes over). A penalty that matters is waited for in a
    // deeper hush. inRunUp and toKick: real seconds from now to the run-up and to the kick.
    penalty(inRunUp, toKick, tense){ load(); if (!enabled) return; const c = ac(); if (!c) return; const t = c.currentTime; beep(2200, t, 0.7, 0.12);
      if (inRunUp > 0.8) beep(2250, t + Math.max(0.8, inRunUp - 0.6), 0.3, 0.09);
      if (crowdGain){ const g = crowdGain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.38, t + 0.1, 0.12); g.setTargetAtTime(tense? 0.03 : 0.05, t + 2.2, 1.2);
        g.setTargetAtTime(tense? 0.2 : 0.16, t + Math.max(2.5, toKick - 1.6), 0.6); } },
    // Stage B4, a shoot-out kick: the crowd settles as the man walks forward and falls quieter the further the shoot-out goes;
    // the whistle, and the noise rising through the run-up. inRunUp and toKick: real seconds from now; tension 0 to 1.
    shootOutKick(inRunUp, toKick, tension){ load(); if (!enabled) return; const c = ac(); if (!c) return; const t = c.currentTime;
      if (inRunUp > 0.8) beep(2250, t + Math.max(0.8, inRunUp - 0.6), 0.3, 0.09);
      if (crowdGain){ const g = crowdGain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.07 - 0.04*tension, t + 1.0, 1.5); g.setTargetAtTime(0.15 + 0.08*tension, t + Math.max(2.5, toKick - 1.6), 0.6); } },
    // the woodwork: a short dull knock, then the crowd's gasp
    woodwork(){ load(); if (!enabled) return; const c = ac(); if (!c) return; const t = c.currentTime;
      const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(70, t+0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t+0.18); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+0.25);
      if (crowdGain){ crowdGain.gain.cancelScheduledValues(t); crowdGain.gain.setTargetAtTime(0.3, t+0.05, 0.08); crowdGain.gain.setTargetAtTime(0.09, t+0.9, 0.6); } },
  };
  MD.audio = A;
})(typeof window!=='undefined'? window : globalThis);
