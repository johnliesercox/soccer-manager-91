'use strict';
// Milestone 3A tests: chances and highlight selection.
//  - the chance generator: shots scale with the official record, every shot has a technique and an outcome that
//    reads back from the ball (post/bar geometry, parries rebound, catches end in the keeper's hands, line
//    clearances start on the line), goals of every kind land on the official second with the official scorer
//  - choreography: headers and volleys are met in the air at the right height, a first-time strike starts where
//    the ball lands, blocks happen on the ball's path, woodwork is struck before the ball comes back
//  - highlight selection: goals, cards and whistles always; the best chances by drama, varied, spread out;
//    a quiet 0-0 runs shorter and shows fewer incidents than a goal-laden match; deterministic
const E = require('./engine.js');
globalThis.Engine = E;
for (const f of ['schema','capture','timeline','behaviour','trajectories','interactions','scene','playback']) require('./src/matchday/'+f+'.js');
const MD = globalThis.Matchday; const EV = MD.EVENT; const G = MD.TIMELINE_GEOMETRY;

let fails = 0; const ok = (c, msg) => { if (!c){ fails++; console.log('FAIL', msg); } };
const dm = (a, b) => Math.hypot((a.x-b.x)*105, (a.y-b.y)*68);

// a season's worth of matches from one seeded world
const st = E.newGame({ seed: 1991, userClub: 3 });
const pres = [];
for (let w=0; w<24; w++){ const res = E.advanceWeek(st); if (st.gameOver){ st.gameOver=null; st.sackOffer=null; st.clubs[st.userClub].confidence=E.CFG.CONF_START; st.clubs[st.userClub].overdraftWeeks=0; } for (const m of res) pres.push(MD.withTimeline(MD.capture(st, m, st.lastWeekInfo))); }
console.log('matches', pres.length);
const isShot = e => e.type===EV.SHOT_SAVED || e.type===EV.SHOT_WIDE || e.type===EV.SHOT_BLOCKED || e.type===EV.SHOT_POST;

// ---- 1. the chance generator ----
{
  const byGoals = {}; const techniques = {}, outcomes = {}, goalKinds = {}; let chanceTagged = 0, shotsAll = 0, badZ = 0, badPost = 0, postHeld = 0, badBar = 0, badCatch = 0, badParry = 0, badLine = 0, badBlock = 0;
  for (const p of pres){
    const goals = p.official.scorers.length;
    const shots = p.events.filter(isShot);
    (byGoals[goals] = byGoals[goals] || []).push(shots.length);
    for (const e of shots){
      shotsAll++;
      techniques[e.technique] = (techniques[e.technique]||0) + 1;
      if (e.chanceId) chanceTagged++;
      const o = e.type===EV.SHOT_POST? e.woodwork : e.type===EV.SHOT_SAVED? e.save : e.type===EV.SHOT_WIDE? e.miss : (e.line? 'line' : e.slide? 'slide' : 'stand');
      outcomes[o] = (outcomes[o]||0) + 1;
      ok(MD.TECHNIQUES.includes(e.technique), 'shot technique '+e.technique);
      // the ball is met where the technique says: headers around head height, volleys around the knee
      if (e.technique==='header' && (e.finish==='diving'? ((e.from.z||0)*3 < 0.5 || (e.from.z||0)*3 > 0.76) : ((e.from.z||0)*3 < 1.7 || (e.from.z||0)*3 > 2.5))) badZ++;   // met between 1.7 and 2.5 m (a jump for most); stage C2c: a diving header low, 0.5 to 0.75 m
      if (e.technique==='volley' && ((e.finish==='overhead' || e.finish==='bicycle')? ((e.from.z||0)*3 < 1.44 || (e.from.z||0)*3 > 1.76) : Math.abs((e.from.z||0) - G.VOLLEY_Z) > 0.08)) badZ++;   // (stage C2c: an overhead kick high, 1.45 to 1.75 m)
      const gx = e.to.x > 0.5? 1 : 0;
      if (e.type===EV.SHOT_POST){
        if (e.woodwork==='bar' && (Math.abs((e.to.z||0) - G.BAR_Z) > 0.02 || Math.abs(e.to.y - 0.5) > G.POST_Y)) badBar++;
        if (e.woodwork==='post' && (Math.abs(Math.abs(e.to.y - 0.5) - G.POST_Y) > 0.002 || (e.to.z||0) > G.BAR_Z)) badPost++;
        if (Math.abs(e.to.x - gx) > 0.002) badPost++;
        // and it comes back: the next ball event starts at the woodwork
        // (When the whistle or a booking is due before the ball could come back, the builder has the keeper gather it and draws no
        // rebound: about one woodwork strike in ten thousand, in 1.7.1 as now. That one is counted apart and must stay rare.)
        const next = p.events.find(x=>x.matchSecond > e.matchSecond && (x.type===EV.DEFLECTION));
        if (next && Math.abs(next.from.x - e.to.x) <= 1e-6){ /* comes back off the woodwork */ } else if (!p.events.some(x=>x.matchSecond > e.matchSecond && x.matchSecond <= e.matchSecond + 2.5 && x.type===EV.DEFLECTION)) postHeld++; else badPost++;
      }
      if (e.type===EV.SHOT_SAVED){
        if (!e.keeperId) badCatch++;
        if (e.save==='catch'){ const after = p.events.filter(x=>x.matchSecond > e.matchSecond).slice(0, 2); if (after.some(x=>x.type===EV.DEFLECTION)) badCatch++; }   // held: no rebound
        if (e.save==='parry'){ const next = p.events.find(x=>x.matchSecond > e.matchSecond); if (!next || next.type!==EV.DEFLECTION && next.type!==EV.CORNER) badParry++; }   // parried: the ball comes out
      }
      if (e.type===EV.SHOT_BLOCKED && e.line){ if (!e.blockerId || Math.abs(e.to.x - gx) > 0.012 || Math.abs(e.to.y - 0.5) > 0.04) badLine++; }
      if (e.type===EV.SHOT_BLOCKED && !e.line){ if (!e.blockerId || e.to.x===undefined) badBlock++; const d = dm(e.from, e.to); if (e.wall? Math.abs(d - 9.15) > 0.6 : (d > 9 || d < 0.5)) badBlock++; }   // (stage B2: a free kick into the wall strikes it ten yards out)
    }
    for (const g of p.events.filter(e=>e.type===EV.GOAL)){
      const k = g.technique||'kick'; goalKinds[k] = (goalKinds[k]||0) + 1;
      ok(g.provenance==='official' && g.from && g.to && g.duration > 0, 'goal has a from/to/duration '+p.matchId);
      // the scorer makes the final touch: the ball event just before the goal hands him the ball (or he already had it)
      // (stage B2: a goal direct from a free kick follows the free kick being given to its taker, who scores it)
      const prior = p.events.filter(e=>e.matchSecond < g.matchSecond && (e.type===EV.PASS || e.type===EV.CROSS || e.type===EV.DEFLECTION || e.type===EV.TACKLE || e.type===EV.KICK_OFF || e.type===EV.CORNER || e.type===EV.FREE_KICK || e.type===EV.PENALTY)).pop();
      // (stage B3: a goal from the penalty spot follows the penalty being given to its taker, who scores it)
      if (prior && g.playerId && prior.type===EV.PENALTY) ok(g.setPiece==='pen' && prior.playerId===g.playerId && g.technique==='penalty', 'a goal from a penalty is scored by the man it was given to '+p.matchId);
      if (prior && g.playerId && prior.type===EV.FREE_KICK) ok(g.setPiece==='fk' && prior.playerId===g.playerId && g.technique==='freekick', 'a goal from a free kick is scored by the man it was given to '+p.matchId);
      if (prior && g.playerId && (prior.type===EV.PASS || prior.type===EV.CROSS)) ok(prior.toPlayerId===g.playerId || prior.playerId===g.playerId, 'last pass before a goal reaches the scorer '+p.matchId+' '+prior.type+' '+prior.toPlayerId+' vs '+g.playerId);
      if (g.technique==='header') ok(prior && prior.type===EV.CROSS && Math.abs((prior.to.z||0) - (g.from.z||0)) < 0.01 && ((g.from.z||0)*3 >= 1.7 || (g.finish==='diving' && (g.from.z||0)*3 >= 0.5 && (g.from.z||0)*3 <= 0.76)), 'a headed goal comes from a cross met at the height it is headed from (stage C2c: or, for a diving header, from a cross driven in low) '+p.matchId);
      if (g.technique==='volley') ok(prior && prior.type===EV.CROSS, 'a volleyed goal comes from a cross '+p.matchId);
    }
  }
  console.log('shots per match by goals', Object.keys(byGoals).sort((a,b)=>a-b).map(g=>g+':'+(byGoals[g].reduce((a,b)=>a+b,0)/byGoals[g].length).toFixed(1)).join(' '));
  console.log('techniques', JSON.stringify(techniques), 'outcomes', JSON.stringify(outcomes), 'goal finishes', JSON.stringify(goalKinds));
  const avg = g => byGoals[g]? byGoals[g].reduce((a,b)=>a+b,0)/byGoals[g].length : null;
  ok(avg(0)!==null && avg(0) >= 3 && avg(0) <= 9, 'a goalless match has a handful of shots ('+avg(0)+')');
  ok(avg(4)!==null && avg(4) > avg(0) + 3, 'a four-goal match has clearly more shots than a 0-0 ('+avg(4)+' vs '+avg(0)+')');
  ok(Object.values(byGoals).every(list=>list.every(n=>n <= 26)), 'never an absurd number of shots');
  ok(chanceTagged===shotsAll, 'every shot belongs to a tagged chance ('+chanceTagged+'/'+shotsAll+')');
  const openPlay = shotsAll - (techniques.freekick||0) - (techniques.penalty||0);   // stage B2: direct free kicks are the record's set pieces, not open play (B3: nor are penalties)
  ok(['header','volley','first-time','kick'].every(t=>techniques[t] > openPlay*0.025), 'all four techniques occur often enough in open play');
  ok(['post','bar','catch','parry','wide','over','line','slide','stand'].every(o=>outcomes[o] > 0), 'every outcome occurs');
  ok(['header','volley','first-time','kick'].every(t=>goalKinds[t] > 0), 'goals are finished in every technique');
  ok(badZ===0, 'headers and volleys meet the ball at their heights ('+badZ+' off)');
  ok(badPost===0 && badBar===0, 'woodwork strikes land on the post or bar and come back ('+badPost+'/'+badBar+')');
  ok(postHeld <= 1, 'a woodwork strike with no time left for the rebound is rare: the keeper gathers it ('+postHeld+')');
  ok(badCatch===0 && badParry===0, 'catches are held, parries rebound ('+badCatch+'/'+badParry+')');
  ok(badLine===0 && badBlock===0, 'line clearances on the line, blocks on the ball\'s path ('+badLine+'/'+badBlock+')');
}

// ---- 2. choreography of the new actions in the scene ----
{
  const finds = [pres.find(p=>p.events.some(e=>e.technique==='header' && isShot(e))), pres.find(p=>p.events.some(e=>e.type===EV.SHOT_POST)), pres.find(p=>p.events.some(e=>e.type===EV.SHOT_BLOCKED && e.line)), pres.find(p=>p.events.some(e=>e.type===EV.GOAL && e.technique==='header')), pres.find(p=>p.events.some(e=>e.type===EV.SHOT_SAVED && e.save==='catch')), pres.find(p=>p.events.some(e=>e.technique==='volley' && isShot(e)))].filter(Boolean);
  ok(finds.length===6, 'sample matches found for the choreography checks ('+finds.length+')');
  const picks = Array.from(new Set(finds.concat(pres.slice(0, 6))));
  let headers = 0, headersOk = 0, volleys = 0, volleysOk = 0, firstTime = 0, firstTimeOk = 0, catches = 0, catchesOk = 0, posts = 0, postsOk = 0, blocks = 0, blocksOk = 0, dismay = 0;
  for (const p of picks){
    const sc = MD.createScene(p);
    for (const e of p.events){
      if (isShot(e) || e.type===EV.GOAL){
        const launch = e.matchSecond - e.duration;
        const s = sc.getSceneAt(launch - 0.02); const pl = s.players.find(x=>x.id===e.playerId);
        if (!pl) continue;
        if (e.technique==='header'){ headers++; if ((pl.action==='header' || pl.action==='glance' || pl.action==='divehead') && (e.finish==='diving' || s.ball.z > G.HEAD_Z - 0.2) && dm(pl, s.ball) < 3) headersOk++; }   // (stage C2c: a glancing header, a flick, a diving header met low)
        if (e.technique==='volley'){ volleys++; if ((pl.action==='volley' || pl.action==='bicycle') && s.ball.z > 0.05 && dm(pl, s.ball) < 3) volleysOk++; }   // (stage C2c: or met overhead)
        if (e.technique==='first-time'){ firstTime++; if ((pl.action==='shoot' || pl.action==='pass' || pl.action==='placed' || pl.action==='chip') && dm(pl, s.ball) < 3.5) firstTimeOk++; }   // (stage C2c: placed side-foot, or chipped)
        if (e.type===EV.SHOT_SAVED && e.save==='catch'){ catches++; const s2 = sc.getSceneAt(e.matchSecond + 0.3); const gk = s2.players.find(x=>x.id===e.keeperId); if (gk && (gk.action==='catch' || gk.action==='smother') && s2.ball.carrierId===e.keeperId) catchesOk++; }   /* (Stage D, D-b, a justified change: D-b's moments change which shots this sample holds, and it now holds a shot smothered at a forward's feet, a catch that stage C2d draws as the smother; the ball is in the keeper's hands as the check asks) */
        if (e.type===EV.SHOT_POST){ posts++; const s2 = sc.getSceneAt(e.matchSecond - 0.05), s3 = sc.getSceneAt(e.matchSecond + 1.0), s4 = sc.getSceneAt(e.matchSecond + 1.6); const gx = e.to.x > 0.5? 1 : 0; const shooter = s3.players.find(x=>x.id===e.playerId); if (Math.abs(s2.ball.x - gx) < 0.03 && Math.max(dm(s3.ball, e.to), dm(s4.ball, e.to)) > 1.5) postsOk++; if (shooter && shooter.action==='dismay') dismay++; else if (e.finish==='diving' || e.finish==='bicycle' || e.finish==='overhead'){ const s5 = sc.getSceneAt(e.matchSecond + 2.0), sh5 = s5.players.find(x=>x.id===e.playerId); if (sh5 && sh5.action==='dismay') dismay++; } }   /* (Stage D, D-a, a justified addition: Stage D's incidents change which shots this sample holds, and it now holds one off the woodwork from a diving header; a man who went down for it shows his dismay once he is up, as C2c draws it, so he is looked at then) */
        if (e.type===EV.SHOT_BLOCKED && e.blockerId){ blocks++; const s2 = sc.getSceneAt(e.matchSecond - 0.05); const b = s2.players.find(x=>x.id===e.blockerId); if (b && (b.action==='block' || (e.wall && (b.action==='wall' || b.action==='walljump'))) && dm(b, s2.ball) < 2.5) blocksOk++; }   // (a man of a free kick's wall is struck where he stands, or as he jumps)
      }
    }
  }
  console.log(`choreography: headers ${headersOk}/${headers}, volleys ${volleysOk}/${volleys}, first-time ${firstTimeOk}/${firstTime}, catches ${catchesOk}/${catches}, woodwork ${postsOk}/${posts} (dismay ${dismay}), blocks ${blocksOk}/${blocks}`);
  ok(headers > 0 && headersOk/headers >= 0.9, 'headers are met in the air by the header action');
  ok(volleys > 0 && volleysOk/volleys >= 0.9, 'volleys are struck off the ground by the volley action');
  ok(firstTime > 0 && firstTimeOk/firstTime >= 0.9, 'first-time strikes start where the ball lands');
  ok(catches > 0 && catchesOk/catches >= 0.9, 'a caught shot ends in the keeper\'s hands');
  ok(posts > 0 && postsOk/posts >= 0.9, 'the woodwork is struck and the ball comes back');
  ok(posts > 0 && dismay/posts >= 0.9, 'the shooter reacts to the woodwork');
  ok(blocks > 0 && blocksOk/blocks >= 0.85, 'blocks happen on the ball\'s path');
}

// ---- 3. highlight selection ----
{
  const O = MD.PLAYBACK_DEFAULTS;
  const quiet = pres.filter(p=>p.official.scorers.length===0 && !p.official.extra), busy = pres.filter(p=>p.official.scorers.length>=5 && !p.official.extra);
  ok(quiet.length && busy.length, 'found quiet and busy matches ('+quiet.length+'/'+busy.length+')');
  const len = list => list.map(p=>MD.buildTimeMap(p, O).realDuration).reduce((a,b)=>a+b,0)/list.length;
  const hl = list => list.map(p=>MD.buildTimeMap(p, O).highlights).reduce((a,b)=>a+b,0)/list.length;
  console.log(`0-0: ${len(quiet).toFixed(0)}s real, ${hl(quiet).toFixed(1)} highlights; 5+ goals: ${len(busy).toFixed(0)}s, ${hl(busy).toFixed(1)} highlights`);
  ok(len(quiet) < len(busy) - 10, 'a goalless match is over sooner than a goal-laden one');
  ok(hl(quiet) < hl(busy), 'and shows fewer incidents');
  let varied = 0, spread = 0, n = 0, dramaOk = 0, dramaN = 0, routine = 0, cardsShown = 0, cardsTold = 0;
  for (const p of pres.slice(0, 60)){
    const map = MD.buildTimeMap(p, O);
    const map2 = MD.buildTimeMap(p, O);
    ok(JSON.stringify(map.segs)===JSON.stringify(map2.segs), 'selection is deterministic '+p.matchId);
    // every goal, card and whistle sits in a highlight
    // Stage Q, Q-b2 (13 December 2026), a justified change. John: "I'd also like routine bookings in the middle third that lead to
    // nothing meaningful to be omitted as standalone highlights. However, please ensure the manager is still clearly informed of the
    // booking through the commentary, appropriate card indicator, match log and player information." and "Straight red cards and
    // second yellow cards resulting in a dismissal must always be shown." So a card is inside a highlight, as before, or it is a
    // booking the programme tells: one it lists as told (map.qb2.told), a yellow card that sends nobody off, shown as it comes out
    // in a notice of its own in the fast-forward. A red card, a second yellow and every other event here is inside a highlight.
    for (const e of p.events) if (e.type===EV.GOAL || e.type===EV.CARD || e.type===EV.KICK_OFF || e.type===EV.HALF_TIME || e.type===EV.FULL_TIME){ const seg = map.segs.find(s=>e.matchSecond>=s.a && e.matchSecond<=s.b);
      const told = !!(e.type===EV.CARD && e.card!=='red' && !e.second && map.qb2 && map.qb2.told.some(x => x.at===e.matchSecond && x.playerId===e.playerId) && seg && seg.ff && seg.notice);
      if (e.type===EV.CARD){ if (told) cardsTold++; else cardsShown++; }
      ok((seg && !seg.ff) || told, e.type+' inside a highlight'+(map.qb2? ', or a booking told in a notice of its own' : '')+' '+p.matchId); }
    // a chosen chance is shown whole: its first event and its last are inside the same highlight window
    for (const c of map.chances){
      const evs = p.events.filter(e=>e.chanceId===c.id); if (!evs.length) continue;
      const first = Math.min(...evs.map(e=>e.matchSecond - (e.duration||0))), last = Math.max(...evs.map(e=>e.matchSecond));
      const seg = map.segs.find(s=>!s.ff && first>=s.a-0.01 && last<=s.b+0.01);
      ok(seg, 'chance shown whole '+p.matchId+' '+c.id);
    }
    // a corner shown is a corner followed: the delivery and what came of it are inside the same window
    for (const e of p.events) if (e.type===EV.CORNER){
      const seg = map.segs.find(s=>!s.ff && e.matchSecond>=s.a && e.matchSecond<=s.b); if (!seg) continue;
      const after = p.events.filter(x=>x.matchSecond > e.matchSecond && (x.from || x.to || x.at)).slice(0, 2);
      ok(after.every(x=>x.matchSecond <= seg.b + 0.01), 'a corner shown is followed to its outcome '+p.matchId+' '+e.matchSecond);
    }
    n++;
    const tags = map.chances.map(c=>c.tags.join('/'));
    if (new Set(tags).size===tags.length) varied++;
    const ats = map.chances.map(c=>c.at).sort((a,b)=>a-b); if (ats.every((a,i)=>i===0 || a-ats[i-1] > 60)) spread++;
    // what is shown is more dramatic than what is skipped (chances that fall inside a goal or card window are shown anyway)
    const all = MD.chancesOf(p); const shown = new Set(map.chances.map(c=>c.id));
    const inFF = c => { const seg = map.segs.find(s=>c.at>=s.a && c.at<s.b); return seg && seg.ff; };
    const left = all.filter(c=>!shown.has(c.id) && inFF(c));
    const mean = list => list.reduce((a,c)=>a+c.score, 0)/list.length;
    if (left.length && map.chances.length){ dramaN++; if (mean(map.chances) >= mean(left)) dramaOk++; }
    // routine endings (a plain interception, a standing block) are never the whole programme
    // (stage C2b: the programme is every chance shown, those inside a goal or card window as well as those chosen for their drama;
    // until C2b this sample never had a match whose dramatic chances all fell inside its goal windows)
    const inShown = c => map.segs.some(s => !s.ff && c.at >= s.a && c.at <= s.b);
    if (map.chances.length >= 3 && all.filter(inShown).every(c=>c.score < 4)) routine++;
  }
  console.log(`selection over ${n} matches: varied ${varied}, spread ${spread}, drama kept ${dramaOk}/${dramaN}`);
  ok(varied/n > 0.7, 'the chosen chances are mostly all different kinds');
  ok(spread/n > 0.8, 'the chosen chances are spread through the match');
  ok(dramaOk/dramaN > 0.9, 'the most dramatic chances are the ones shown');
  ok(routine===0, 'no programme made only of routine incidents');
}


// ---- 4. the rules of the game and the continuity of the ball (Milestone 3B) ----
{
  const issues = {}; const note = (k, d) => { (issues[k] = issues[k]||[]).push(d); };
  const ballEv = e => e.from || e.to || e.at;
  for (const p of pres){
    const evs = p.events.filter(ballEv); let prev = null;
    for (const e of evs){
      if (e.type===EV.SHOOTOUT_KICK) continue;   // (stage B4: a shoot-out kick's place is the spot the ball will be carried to, given as the taker sets off while the last ball is still being fetched)
      const restart = e.type===EV.KICK_OFF || e.type===EV.SECOND_HALF || e.type===EV.ET_START || e.type===EV.GOAL_KICK || e.type===EV.CORNER || e.type===EV.PENALTY;   // (stage B3: the taker carries the ball from the foul to the spot, scene.js)
      const start = e.from || e.at; const startT = e.from? e.matchSecond - (e.duration||0) : e.matchSecond;
      // the ball never teleports: between two events it can only be carried, at a footballer's pace
      if (prev && !restart && start && !(prev.type===EV.PENALTY && e.type===EV.CARD)){ const dt   /* (stage B3: the card for a penalty's foul is where the foul was; the penalty's own place is the spot) */ = Math.max(0, startT - prev.t); const d = dm(start, prev.pt); if (d > 6.5*dt + 2.5) note((prev.type===EV.GOAL_KICK && dt < 0.01 && d < 7 && (e.type===EV.TACKLE || e.type===EV.CLEARANCE || e.type===EV.INTERCEPTION))? 'goalkick-rushed' : 'teleport', `${p.matchId} ${prev.type} -> ${e.type} ${d.toFixed(1)}m in ${dt.toFixed(1)}s`); }
      if (e.type===EV.CORNER){
        // a corner only after the defending side touched the ball last: a parry, a block, a clearance, a keeper's hand
        const i = p.events.indexOf(e); let j = i-1; while (j>=0 && !(p.events[j].from || p.events[j].at)) j--;
        const flight = p.events[j];
        if (!flight || !(flight.type===EV.DEFLECTION || flight.type===EV.CLEARANCE)) note('corner-chain', `${p.matchId} ${e.matchSecond} after ${flight && flight.type}`);
        else {
          let k = j-1; while (k>=0 && !(p.events[k].from || p.events[k].at)) k--;
          const last = p.events[k];
          const defTouch = flight.type===EV.CLEARANCE || flight.keeperId || (last && (last.type===EV.SHOT_SAVED || last.type===EV.SHOT_BLOCKED || last.type===EV.CLEARANCE || (last.type===EV.DEFLECTION && last.keeperId) || (last.type===EV.CROSS && last.toTeamId && last.toTeamId!==last.teamId)));
          if (!defTouch) note('corner-untouched', `${p.matchId} ${e.matchSecond} after ${last && last.type} ${last && (last.woodwork||last.miss||'')}`);
        }
      }
      if (e.type===EV.GOAL_KICK){
        // a goal kick only when the attacking side put it behind: wide, over, or off the woodwork and out untouched
        const i = p.events.indexOf(e); let j = i-1; while (j>=0 && !(p.events[j].from || p.events[j].at)) j--;
        const last = p.events[j];
        if (!(last && (last.type===EV.SHOT_WIDE || (last.type===EV.DEFLECTION && !last.keeperId && !last.rebound)))) note('goalkick-chain', `${p.matchId} ${e.matchSecond} after ${last && last.type}`);
      }
      // a live ball never lands beyond the lines (stage C2b: except one played over the touchline for a throw-in, marked out: 'touch')
      /* (Stage Q, Q-b2, Q2, a justified addition: a defender's header or clearance that goes behind for a corner now ends on the goal
         line where he sent it, marked out: 'goal', instead of at the corner flag: John, 13 December 2026, "The ball should cross the
         goal line where the contact actually sends it, rather than automatically travelling towards the corner flag." It is allowed
         only when a corner to the other side is the next thing that happens; test-corners.js holds the rest.) */
      const behindForCorner = e.out==='goal' && (() => { const nx = p.events[p.events.indexOf(e) + 1]; return !!(nx && nx.type===EV.CORNER && nx.behind && nx.teamId!==e.teamId); })();
      if (e.to && e.out!=='touch' && !behindForCorner && !(e.type===EV.SHOT_WIDE || e.type===EV.DEFLECTION || e.type===EV.GOAL || e.type===EV.SHOT_POST || e.type===EV.SHOT_SAVED || e.type===EV.SHOT_BLOCKED || e.type===EV.SHOOTOUT_SHOT || e.type===EV.NO_GOAL)){   /* (Stage D, D-a, a justified addition: a goal disallowed ends in the net, as a goal does) */   // (B4: a shoot-out kick ends at the goal, as a shot does)
        if (e.to.x <= 0.001 || e.to.x >= 0.999 || e.to.y <= 0.001 || e.to.y >= 0.999) note('live-out', `${p.matchId} ${e.type} ${JSON.stringify(e.to)}`);
      }
      prev = { pt: e.to || e.at, t: e.matchSecond, type: e.type };
    }
    // a catch is held: the keeper's distribution follows, never a rebound
    for (const e of p.events) if (e.type===EV.SHOT_SAVED && e.save==='catch'){ const nx = p.events.find(x=>x.matchSecond > e.matchSecond && ballEv(x)); if (nx && nx.type===EV.DEFLECTION) note('catch-rebound', p.matchId+' '+e.matchSecond); }
  }
  for (const k of Object.keys(issues)) console.log('rules:', k, issues[k].length, issues[k].slice(0, 3));
  ok(!issues.teleport, 'the ball is never teleported between events');
  // A known blemish of the builder, in 1.7.1 as now (about one match in two thousand, found on 20 November 2026 when the lean drew
  // this sample's matches differently): a goal kick placed with a booking a few seconds off is not taken; the keeper is drawn
  // stepping out a few metres and losing the ball in the same second. It is counted apart so that it stays rare; curing it would
  // change the pictures of matches with the default plan, which the tactics milestone must leave exactly as they were.
  // Cured in Milestone 4, Stage A2 (30 November 2026): a goal kick placed is now taken before anything else can happen to the ball.
  ok(!issues['goalkick-rushed'], 'no goal kick is lost in the second it is placed ('+(issues['goalkick-rushed']||[]).length+')');
  ok(!issues['corner-chain'] && !issues['corner-untouched'], 'every corner follows a touch by the defending side');
  ok(!issues['goalkick-chain'], 'every goal kick follows the attackers putting the ball behind');
  ok(!issues['live-out'], 'a live ball never lands beyond the lines');
  ok(!issues['catch-rebound'], 'a caught shot never rebounds');
}

// ---- 5. commentary follows the action ----
{
  const O = MD.PLAYBACK_DEFAULTS; let strikesFirst = 0, strikesN = 0, leadIns = 0, windows = 0, stale = 0;
  for (const p of pres.slice(0, 40)){
    const map = MD.buildTimeMap(p, O); const lines = MD.linesOf(p, map);
    ok(lines.every((l,i)=>i===0 || l.t >= lines[i-1].t), 'lines in time order '+p.matchId);
    // every shot's strike line comes before its outcome line, at the launch
    for (const e of p.events) if (/SHOT|GOAL/.test(e.type) && e.say && e.text){ strikesN++; const a = lines.find(l=>l.eventId===e.id && l.say), b = lines.find(l=>l.eventId===e.id && !l.say); if (a && b && a.t < b.t && Math.abs(a.t - (e.matchSecond - e.duration)) < 0.02) strikesFirst++; }
    // each highlight that opens on open play has a lead-in within its first second
    const OPENERS = [EV.KICK_OFF, EV.SECOND_HALF, EV.ET_START, EV.HALF_TIME, EV.FULL_TIME, EV.ET_HALF, EV.ET_END, EV.CORNER, EV.GOAL_KICK, EV.PENALTIES, EV.SHOOTOUT_RESULT];
    for (const seg of map.segs){ if (seg.ff || seg.b - seg.a < 7) continue; const opensOnPlay = !p.events.some(e=>e.matchSecond >= seg.a && e.matchSecond <= seg.a + 1.5 && OPENERS.includes(e.type)); if (!opensOnPlay) continue; windows++; if (lines.some(l=>l.lead && l.t >= seg.a && l.t <= seg.a + 1)) leadIns++; }
    // nothing said inside a highlight is older than eight seconds of match time at the strike of any shot in it
    for (const e of p.events) if (/SHOT/.test(e.type)){ const seg = map.segs.find(s=>e.matchSecond>=s.a && e.matchSecond<s.b); if (!seg || seg.ff) continue; const t = e.matchSecond - e.duration; const last = lines.filter(l=>l.t <= t && (l.official || !map.segs.find(s=>l.t>=s.a && l.t<s.b).ff)).pop(); if (!last || t - last.t > 8) stale++; }
  }
  console.log(`commentary: ${strikesFirst}/${strikesN} strikes spoken at the kick, ${leadIns}/${windows} highlights with a lead-in, ${stale} stale moments`);
  ok(strikesN > 50 && strikesFirst===strikesN, 'every shot is called as it is struck, its outcome as it lands');
  ok(windows > 0 && leadIns===windows, 'every highlight that opens on open play has a lead-in line');
  ok(stale===0, 'no shot is struck under a line more than eight seconds old');
}

// ---- 6. celebrations, reactions and the crowd ----
{
  const styles = new Set(), keeperReacts = [], mates = []; let crowdOk = 0, crowdN = 0, dismayKinds = new Set();
  for (const p of pres.slice(0, 12)){
    const sc = MD.createScene(p);
    for (const w of sc.windows.filter(w=>w.kind==='celebration')){
      styles.add(w.style);
      const scorerCues = []; let gkCue = null, mateCount = 0;
      for (let t=w.from+0.5; t<w.to; t+=0.5){
        const s = sc.getSceneAt(t);
        const sc1 = s.players.find(q=>q.id===w.focusId); if (sc1 && sc1.action==='celebrate') scorerCues.push(sc1.actionDetail? sc1.actionDetail.variant||0 : 0);
        const gk = s.players.find(q=>q.role==='GK' && q.teamId!==w.teamId); if (gk && gk.action==='dismay') gkCue = gk.actionDetail;
        mateCount = Math.max(mateCount, s.players.filter(q=>q.teamId===w.teamId && q.id!==w.focusId && q.action==='celebrate').length);
        if (s.crowd){ crowdN++; if (s.crowd.teamId===w.teamId && s.crowd.age >= 0 && s.crowd.intensity >= (w.style===5? 0.5 : 1)) crowdOk++; }   // (stage C2d: a consolation for a side still well behind is subdued, the crowd too)
      }
      ok(scorerCues.length > 4, 'the scorer celebrates through the window '+p.matchId);
      keeperReacts.push(!!gkCue); mates.push(w.style===5? mateCount + 1 : mateCount);   // (stage C2d: a consolation is one quick high five on the way back, nobody else: one team-mate is all of it)
    }
    for (let t=0; t<sc.duration; t+=1){ const s = sc.getSceneAt(t); for (const q of s.players) if (q.action==='dismay' && q.actionDetail) dismayKinds.add(q.actionDetail.variant||0); }
  }
  console.log(`celebrations: styles ${[...styles].sort().join(',')}, keeper reacts in ${keeperReacts.filter(Boolean).length}/${keeperReacts.length}, teammates joining ${Math.min(...mates)}..${Math.max(...mates)}, crowd frames ${crowdOk}/${crowdN}, dismay variants ${[...dismayKinds].sort().join(',')}`);
  ok(styles.size >= 3, 'at least three celebration styles across the sample');
  ok(keeperReacts.length && keeperReacts.every(Boolean), 'the beaten keeper reacts to every goal');
  ok(mates.length && mates.every(n=>n >= 2), 'teammates join every celebration (a consolation: the one who gives him a high five)');
  ok(crowdN > 0 && crowdOk===crowdN, 'the crowd signal names the scoring side for the whole celebration');
  ok(dismayKinds.size >= 2, 'missed chances draw more than one kind of reaction');
}

// ---- 7. bookings read from the picture (Milestone 3C) ----
{
  let cards = 0, refNear = 0, offenderAtFoul = 0, foulShown = 0, victimDown = 0;
  for (const p of pres.slice(0, 40)){
    const cardEvents = p.events.filter(e=>e.type===EV.CARD && e.playerId); if (!cardEvents.length) continue;
    const sc = MD.createScene(p);
    for (const c of cardEvents){
      const foul = p.events.filter(e=>e.type===EV.FOUL && e.playerId===c.playerId && e.matchSecond <= c.matchSecond && c.matchSecond - e.matchSecond < 8).pop(); if (!foul) continue;
      cards++;
      const sCard = sc.getSceneAt(c.matchSecond + 0.3); const off = sCard.players.find(q=>q.id===c.playerId);
      if (off && !off.sentOff && dm(sCard.ref, off) <= 3) refNear++;                                  // the referee shows it from beside him
      const sFoul = sc.getSceneAt(foul.matchSecond); const offF = sFoul.players.find(q=>q.id===c.playerId);
      if (offF && dm(offF, foul.at) <= 3) offenderAtFoul++;                                           // he is where the foul is
      if (offF && offF.action==='tackle') foulShown++;                                                  // and goes in
      const sAfter = sc.getSceneAt(foul.matchSecond + 1); if (sAfter.players.some(q=>q.action==='dismay' && q.id!==c.playerId && dm(q, foul.at) <= 3)) victimDown++;   // the man he fouled goes down
    }
  }
  console.log(`bookings: ${cards} with a foul, referee beside the offender ${refNear}, offender at the foul ${offenderAtFoul}, foul shown ${foulShown}, victim down ${victimDown}`);
  ok(cards > 0 && refNear >= cards*0.9, 'the referee shows the card from beside the offender');
  ok(cards > 0 && offenderAtFoul >= cards*0.9, 'the offender is where the foul happens');
  ok(cards > 0 && foulShown >= cards*0.9, 'the foul is shown as a challenge');
  ok(cards > 0 && victimDown >= cards*0.8, 'the man fouled goes down');
}

console.log(fails? `\n${fails} FAILURES` : '\nALL HIGHLIGHT TESTS PASSED');
process.exit(fails? 1 : 0);
