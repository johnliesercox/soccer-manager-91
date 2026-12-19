// ============================================================================
//  Matchday: capture adapter
//  Turns a finished match record (what the game's playMatch returned, after
//  every post-processing step has run) into an immutable MatchPresentation.
//  It reads the official record and the state; it never calls playMatch,
//  never touches the game's random generator and never mutates game objects.
//
//  Call it only once the week has been fully resolved: for European second
//  legs the game adjusts the score and extra after playMatch returns, and the
//  adapter must see the finalised figures.
// ============================================================================
(function(root){
  const MD = root.Matchday;
  // the game's engine: a property of the global object under Node (the tests), a top-level constant of the page in the built
  // game (which is not a property of window, so it is asked for by name)
  const ENG = root.Engine || (typeof Engine!=='undefined'? Engine : null);
  const B2ON = () => !(MD.STYLE && MD.STYLE.b2===false);
  // Stage D (D-a): the officials' record of offsides and goals disallowed (Engine.incidentRows), for the view to draw; nothing with
  // Stage D switched off (MD.STYLE.d = false: the presentation before Stage D), or on a record without them
  const D_ON = () => MD.stageDOn? MD.stageDOn() : !(MD.STYLE && MD.STYLE.d===false);   // (Stage D on, and every stage it is built on: with an earlier stage off the presentation is that stage's)
  const incidentsOf = (os, ids, keep) => (D_ON() && Array.isArray(os))? os.map((e, i) => ({ eventId: 'inc-'+(i+1), kind: e[0]? 'disallowed' : 'offside', teamId: e[1]? ids.away : ids.home, playerId: String(e[3]), minute: e[2], how: ['through', 'long', 'cross', 'flick', 'freekick', 'corner'][e[4]] || 'through', trap: !!e[5], reason: e[0]? (e[6]? 'foul' : 'offside') : null, keeperId: e[7]? String(e[7]) : null })).filter(x => !keep || keep(x)) : null;
  // Stage D, D-b: the record's appeals, consultations and confrontations (Engine.dramaRows' list), for the view to draw; nothing with
  // D-b switched off (MD.STYLE.db = false) or Stage D off, or on a record without them
  const DB_ON = () => D_ON() && (MD.stageDbOn? MD.stageDbOn() : !(MD.STYLE && MD.STYLE.db===false));
  const KINDS_DB = ['appeal', 'penalty', 'red', 'goal', 'confrontation'];
  const dramaOf = (dr, ids) => (DB_ON() && Array.isArray(dr))? dr.map((e, i) => ({ eventId: 'dr-'+(i+1), kind: KINDS_DB[e[0]], teamId: e[1]? ids.away : ids.home, minute: e[2], playerId: String(e[3]), otherId: (e[0]===3 || !e[4])? null : String(e[4]),
    consulted: e[0]===0? !!e[5] : e[0]!==4, stood: e[0]===3? !e[4] : null, second: (e[0]===2 || e[0]===4)? !!e[5] : null })) : null;
  const STAGE_S_ON = () => !(MD.STYLE && MD.STYLE.subs===false);   // Stage S, S-d switched off (the tests): a match with the rules on is presented as at S-c   // Milestone 4 Stage B2 switched off (the tests): the presentation is as before B2

  // Kit colours are presentation data, not game data. Approximate 1990-91
  // colours; anything not listed gets a deterministic colour from its id.
  const KITS = {
    'Arsenal':['#EF0107','#FFFFFF'],'Liverpool':['#C8102E','#FFFFFF'],'Crystal Palace':['#1B458F','#C4122E'],'Leeds United':['#FFFFFF','#1D428A'],
    'Manchester City':['#6CABDD','#FFFFFF'],'Manchester United':['#DA291C','#FFFFFF'],'Wimbledon':['#0A2B8C','#FFD200'],'Nottingham Forest':['#E53233','#FFFFFF'],
    'Everton':['#003399','#FFFFFF'],'Tottenham Hotspur':['#FFFFFF','#132257'],'Chelsea':['#034694','#FFFFFF'],'Queens Park Rangers':['#1D5BA4','#FFFFFF'],
    'Sheffield United':['#EC2227','#FFFFFF'],'Southampton':['#D71920','#FFFFFF'],'Norwich City':['#FFF200','#00A650'],'Coventry City':['#78D0F1','#1F3B70'],
    'Oldham Athletic':['#004A97','#FFFFFF'],'West Ham United':['#7A263A','#1BB1E7'],'Sheffield Wednesday':['#0E63AD','#FFFFFF'],'Notts County':['#000000','#FFFFFF'],
    'Millwall':['#001D5E','#FFFFFF'],'Brighton & Hove Albion':['#0057B8','#FFFFFF'],'Middlesbrough':['#E21C23','#FFFFFF'],'Barnsley':['#E31B23','#FFFFFF'],
    'Bristol City':['#E21C38','#FFFFFF'],'Oxford United':['#FFF200','#1A3B8C'],'Newcastle United':['#241F20','#FFFFFF'],'Wolverhampton Wanderers':['#FDB913','#231F20'],
    'Bristol Rovers':['#0054A6','#FFFFFF'],'Ipswich Town':['#0044A9','#FFFFFF'],'Port Vale':['#FFFFFF','#000000'],'Charlton Athletic':['#D4021D','#FFFFFF'],
    'Cambridge United':['#F4B223','#000000'],'Southend United':['#1E3C92','#FFFFFF'],'Grimsby Town':['#231F20','#FFFFFF'],'Bolton Wanderers':['#FFFFFF','#263C7E'],
    'Tranmere Rovers':['#FFFFFF','#0033A0'],'Brentford':['#E30613','#FFFFFF'],'Bury':['#FFFFFF','#0E2B6B'],'Bradford City':['#F7A700','#7B1113'],
    'Bournemouth':['#DA291C','#000000'],'Wigan Athletic':['#1D5BA4','#FFFFFF'],'Huddersfield Town':['#0E63AD','#FFFFFF'],'Birmingham City':['#0000FF','#FFFFFF'],
    'Leyton Orient':['#E21B23','#FFFFFF'],'Stoke City':['#E03A3E','#FFFFFF'],'Reading':['#004494','#FFFFFF'],'Exeter City':['#E8282E','#FFFFFF'],
    'Darlington':['#FFFFFF','#000000'],'Stockport County':['#0A3B8C','#FFFFFF'],'Hartlepool United':['#1F8BD6','#FFFFFF'],'Peterborough United':['#0F4C9A','#FFFFFF'],
    'Blackpool':['#F68712','#FFFFFF'],'Burnley':['#6C1D45','#99D6EA'],'Torquay United':['#FFEB3B','#1E3C92'],'Scunthorpe United':['#B21E2F','#FFFFFF'],
    'Scarborough':['#E51A26','#FFFFFF'],'Northampton Town':['#8B1E3F','#FFFFFF'],'Doncaster Rovers':['#D81E27','#FFFFFF'],'Rochdale':['#1F3B70','#FFFFFF'],
    'Cardiff City':['#0070B5','#FFFFFF'],'Lincoln City':['#D71920','#FFFFFF'],'Gillingham':['#0054A6','#FFFFFF'],'Walsall':['#E0262F','#FFFFFF'],
    'AC Milan':['#FB090B','#000000'],'Juventus':['#FFFFFF','#000000'],'Internazionale':['#010E80','#000000'],'Real Madrid':['#FFFFFF','#FEBE10'],'Barcelona':['#A50044','#004D98'],
    'Bayern Munich':['#DC052D','#FFFFFF'],'Marseille':['#FFFFFF','#2FAEE0'],'PSV Eindhoven':['#ED1C24','#FFFFFF'],'Ajax':['#FFFFFF','#D2122E'],'Benfica':['#E83030','#FFFFFF'],
    'Porto':['#0056A7','#FFFFFF'],'Napoli':['#12A0D7','#FFFFFF'],'Rangers':['#1B458F','#FFFFFF'],'Celtic':['#16A34A','#FFFFFF'],'Red Star Belgrade':['#E31E24','#FFFFFF'],
  };
  function hashColour(id){ const h = MD.hashString('kit'+id); const hue = h % 360; return ['hsl('+hue+',70%,42%)', '#FFFFFF']; }
  // Shirt patterns for the clubs that wore them in 1991 (presentation only; a plain shirt otherwise).
  const PATTERNS = {
    stripes: ['Newcastle United','Sheffield United','Stoke City','Crystal Palace','Brentford','Sheffield Wednesday','Notts County','Grimsby Town','Exeter City','Southampton','Huddersfield Town','Lincoln City','Hartlepool United','Darlington','Scunthorpe United','Brighton & Hove Albion'],
    hoops: ['Queens Park Rangers','Reading','Doncaster Rovers'],
    quarters: ['Bristol Rovers'],
  };
  const PATTERN_OF = {}; for (const [pat, list] of Object.entries(PATTERNS)) for (const n of list) PATTERN_OF[n] = pat;
  function kitFor(club){ const k = KITS[club.name]; return k? { primary:k[0], secondary:k[1], pattern: PATTERN_OF[club.name]||'plain' } : { primary: hashColour(club.id)[0], secondary: '#FFFFFF', pattern:'plain' }; }

  // Shirt numbers by slot within the XI (presentation only).
  const SHIRTS = { GK:[1], DEF:[2,5,6,3,4], MID:[7,4,8,10,11], FWD:[9,10,11,7] };
  function numberXI(xi, teamId){
    const used = new Set(); const out = [];
    const counters = {GK:0,DEF:0,MID:0,FWD:0};
    for (const x of xi){
      const pool = SHIRTS[x.slot]; let n = pool[Math.min(counters[x.slot], pool.length-1)]; counters[x.slot]++;
      while (used.has(n)) n++; used.add(n);
      out.push({ id: String(x.p.id), teamId, name: x.p.name, role: x.slot, naturalRole: x.p.pos, shirtNo: n, skill: x.p.skill });
    }
    return out;
  }

  // m: a finished match record from the game's results list. state: the game.
  // info: { season, week, competition, round, leg } for ids and labels.
  function capture(state, m, info){
    info = info||{};
    const home = m.home, away = m.away;
    const homeId = 'club-'+home.id, awayId = 'club-'+away.id;
    const matchId = ['s'+(info.season||state.season), 'w'+(info.week||state.week), home.id, away.id, info.competition||(m.euro? 'euro-'+m.euro.comp : m.cupKey? 'cup-'+m.cupKey : 'league')].join('-');
    const players = numberXI(m.xiH, homeId).concat(numberXI(m.xiA, awayId));
    const pid = new Set(players.map(p=>p.id));
    const scorers = (m.scorers||[]).map((s,i)=>({ eventId:'goal-'+(i+1), teamId: s.side==='H'? homeId : awayId, playerId: pid.has(String(s.p.id))? String(s.p.id) : null, playerName: s.p.name, minute: s.min, period: s.et? 'extraTime' : 'regulation' }));
    const cards = (m.cards||[]).map((c,i)=>({ eventId:'card-'+(i+1), teamId: c.side==='H'? homeId : awayId, playerId: pid.has(String(c.p.id))? String(c.p.id) : null, playerName: c.p.name, minute: c.min, card: c.type==='R'? 'red' : 'yellow' }));
    const extra = m.extra==='aet'? 'aet' : (m.extra && m.extra.startsWith('pens'))? 'pens' : null;
    const competition = m.euro? { kind:'euro', key: m.euro.comp, name: (root.Engine? root.Engine.CFG.EURO.comps[m.euro.comp].name : m.euro.comp), round: m.euro.round, leg: m.euro.leg||null, final: !!m.euro.final }
      : m.cupKey? { kind:'cup', key: m.cupKey, name: (root.Engine? root.Engine.CFG.CUPS[m.cupKey].name : m.cupKey), round: m.cup, neutral: !!m.neutral }
      : { kind:'league', key:'league', name:'League', division: home.div };
    const p = {
      schemaVersion: MD.SCHEMA_VERSION,
      matchId, seed: MD.hashString(matchId),
      competition,
      period: { regulationMinutes: 90, hasExtraTime: !!extra, hasPenalties: extra==='pens' },
      teams: { home: { id: homeId, clubId: home.id, name: home.name, short: home.short, kit: kitFor(home) }, away: { id: awayId, clubId: away.id, name: away.name, short: away.short, kit: kitFor(away) } },
      players,
      official: { homeGoals: m.gH, awayGoals: m.gA, scorers, extra, penaltiesWinnerTeamId: m.extra==='pens-H'? homeId : m.extra==='pens-A'? awayId : null, cards,
        injuries: (m.injuries||[]).map(x=>({ playerId: String(x.id), name: x.name, teamId: x.club===home.id? homeId : awayId, weeks: x.injury })),
        attendance: m.att, aggregate: m.agg? { home: m.agg.b, away: m.agg.a } : null,   // the game stores aggregates as (first-leg home, first-leg away); in the second leg those are away and home
        winnerTeamId: m.winner!==undefined? 'club-'+m.winner : null,
        // Milestone 4, stage B2: what the engine recorded of penalties and direct free kicks (CFG.RECORDS.SETPIECE) and each
        // player's recorded shots [shots, on target], for the view to draw and to stay within. Null on a record without them
        // (an older build, or the rules of 1.7 and 1.8): then the view draws no free kick and keeps no count, as before.
        // With B2 switched off (MD.STYLE.b2 = false, for the tests) the two are not there at all: the presentation is the one before B2.
        ...(B2ON()? { setPieces: (m.stats && ENG && ENG.setPieceRows && ENG.setPieceRows(m.stats))? ENG.setPieceRows(m.stats).map(e => Object.assign({}, e, { teamId: e.side==='H'? homeId : awayId, minute: e.min, takerId: String(e.taker), fouledId: e.fouled? String(e.fouled) : null, foulerId: String(e.fouler) })) : null,
        shots: (m.stats && Array.isArray(m.stats.sp) && m.stats.r)? Object.fromEntries(m.stats.r.map(r => [String(r[0]), [r[3], r[4]]])) : null,
        // stage B4: the shoot-out kick by kick (Engine.shootOutRows; the engine's own, its winner the official one), or null
        shootOut: (m.stats && ENG && ENG.shootOutRows && ENG.shootOutRows(m.stats))? (so => ({ first: so.first==='H'? homeId : awayId, score: so.score.slice(), kicks: so.kicks.map(k => ({ teamId: k.side==='H'? homeId : awayId, takerId: String(k.taker), outcome: k.outcome, aim: k.aim, dive: k.dive })) }))(ENG.shootOutRows(m.stats)) : null } : {}) },
      events: null,   // filled by the timeline builder
    };
    { const inc = incidentsOf(m.stats && m.stats.os, { home: homeId, away: awayId }); if (inc) p.official.incidents = inc; }
    { const dr = dramaOf(m.stats && m.stats.dr, { home: homeId, away: awayId }); if (dr) p.official.drama = dr; }   // (Stage D, D-b)
    // The plans the match was played to and the home side's possession, from the engine's match record (the tactics
    // milestone). The timeline leans its illustrative play on them and on nothing else; they decide no result.
    // Absent on a record without plans (an older build, or the 1.7.1 rules), and then nothing leans.
    { const plan = t => t? Object.freeze({ m: t.m|0, p: t.p|0, r: t.r|0, s: t.s|0 }) : null; const ov = MD.styleOverride || root.__sm91StyleOverride || null;   // for the tests' style sweep only (tools/style-preload.js): the pictures drawn to plans the match was not played to
      const th = plan(ov? ov.home : m.tH), ta = plan(ov? ov.away : m.tA);
      if (th && ta) p.tactics = Object.freeze({ home: th, away: ta, possession: (typeof m.poss==='number' && m.poss > 0 && m.poss < 1)? m.poss : 0.5 }); }
    // Kit clash. A striped, hooped or quartered shirt is two colours, a plain one is one: if any colour of the home shirt
    // is close to any colour of the away shirt, the away side changes. It wears its second colour as a plain shirt if that
    // clears the home shirt, and otherwise the first spare kit that does.
    // A shirt that is all pitch-green is changed too, home or away (the second colour as a plain shirt).
    { const spare = SPARE_KITS.map(k => ({ primary: k[0], secondary: k[1], pattern:'plain', changed: true }));
      const swapped = k => ({ primary: k.secondary, secondary: k.primary, pattern:'plain', changed: true });
      if (pitchGreen(p.teams.home.kit)){ const own = p.teams.home.kit; p.teams.home.kit = [swapped(own)].concat(spare).find(k => !pitchGreen(k)) || own; }
      const hk = p.teams.home.kit, own = p.teams.away.kit;
      if (kitsClash(hk, own) || pitchGreen(own)) p.teams.away.kit = [swapped(own)].concat(spare).find(k => !kitsClash(hk, k) && !pitchGreen(k)) || swapped(own);
    }
    if (m.S && m.S.first && m.S.slots && STAGE_S_ON()) return Object.freeze(captureSubs(state, m, info, p));   // (Stage S, S-d: a match with the substitution rules on)
    return Object.freeze(p);
  }
  function rgb(c){ if (c[0]==='#'){ return [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)]; } const m = /hsl\((\d+),(\d+)%,(\d+)%\)/.exec(c); if (!m) return [128,128,128]; const h=+m[1]/360, s=+m[2]/100, l=+m[3]/100; const f=(n)=>{ const k=(n+h*12)%12; const a=s*Math.min(l,1-l); return Math.round(255*(l - a*Math.max(-1, Math.min(k-3, 9-k, 1)))); }; return [f(0),f(8),f(4)]; }
  const shirtColours = k => (k.pattern && k.pattern!=='plain')? [k.primary, k.secondary] : [k.primary];
  const PITCH_GREEN = '#3C9A46'; const pitchGreen = k => shirtColours(k).every(c => { const x = rgb(c), y = rgb(PITCH_GREEN); return Math.hypot(x[0]-y[0], x[1]-y[1], x[2]-y[2]) < 80; });
  const kitsClash = (a, b) => shirtColours(a).some(x => shirtColours(b).some(y => similar(x, y)));
  const SPARE_KITS = [['#FFD200','#202020'], ['#FFFFFF','#202020'], ['#6CB4EE','#1F2A44'], ['#E03A3E','#FFFFFF'], ['#1F2A44','#FFFFFF'], ['#F28C28','#202020']];   // yellow, white, sky, red, navy, orange
  function similar(a,b){ const x = rgb(a), y = rgb(b); const d = Math.sqrt((x[0]-y[0])**2 + (x[1]-y[1])**2 + (x[2]-y[2])**2); return d < 110; }


  // ---- Stage S, S-d: a match played with the substitution rules on ----
  // The match is shown a half at a time. The first half is built from the first-half record alone (record.S.first, settled at
  // half-time, with the first half's own statistics), so that it can be watched before the managers decide anything at half-time,
  // shows nothing of what follows, and is the same picture afterwards whatever they decided. The second half is built from the
  // finished record, starting from the half-time line-ups. The match as a whole is the two put together (timeline.js, withTimeline).
  // Starters are numbered by their places as before; the two named substitutes wear 12 and 14, as in 1990-91.
  const SUBS_NO = [12, 14];
  // Stage Q, Q-a (Q8, release-blocking; John, 10 and 11 December 2026): the men of a match are taken from the match's own record, not
  // from the game's current list of players, so a match can always be drawn after a man has been released, transferred, retrained
  // or has retired. The record already holds every man who played (the engine's list of the men of each side, the scorers, the
  // cards, the injured and the men on the pitch at the end): nothing more is stored. What the pictures take from a man is his name
  // (which never changes); his place, his shirt number and his minutes come from the record's own line-ups and log, as they were
  // at the time. The current list is a fallback only, and if neither has him the match is still drawn, with his shirt number.
  function menOf(m){ const men = {}, add = q => { if (q && q.id!==undefined && q.id!==null && !men[q.id]) men[q.id] = q; };
    if (!m) return men;
    for (const x of (m.xiH || []).concat(m.xiA || [])) add(x && x.p);
    if (m.S && Array.isArray(m.S.end)) for (const side of m.S.end) for (const x of (side || [])) add(x && x.p);
    for (const x of (m.scorers || [])) add(x && x.p); for (const x of (m.cards || [])) add(x && x.p); for (const q of (m.injuries || [])) add(q);
    return men; }
  const whoFrom = (state, men) => id => (men && men[id]) || (state && state.players && state.players[id]) || null;
  const slotsAt = (log, minute) => { let e = log[0]; for (const x of log) if (x[0] <= minute) e = x; return e? Object.fromEntries(e[1].map(v => [String(v[0]), v[1]])) : {}; };
  // the players of both sides: every man who played, starters first (numbered as before), then the substitutes who came on
  function subsPlayers(state, ids, first, log, bench, entry, who){
    who = who || whoFrom(state, null);
    const out = [], known = id => who(id) || { id, name: '', pos: null, skill: null, unknown: true };   // (Q8: never fail for a man no longer in the game)
    [['home', 0], ['away', 1]].forEach(([k, s]) => {
      const teamId = ids[k], start = log[s][0][1].map(v => ({ p: known(v[0]), slot: v[1] }));
      const xi = numberXI(start, teamId); for (const x of xi) if (!x.name) x.name = 'No. ' + x.shirtNo; out.push(...xi);
      for (const id of entry[s]){ const p = known(id); const n = SUBS_NO[bench[s].indexOf(id)] || (12 + 2*out.filter(x => x.teamId===teamId && x.sub).length);
        out.push({ id: String(id), teamId, name: p.name || ('No. ' + n), role: entry.role[id], naturalRole: p.pos, shirtNo: n, skill: p.skill, sub: true }); } });
    return out; }
  // when each substitute came on (minute order), and the place he took
  function entries(log, within){ const out = [[], []]; out.role = {}; log.forEach((l, s) => { const seen = new Set(l[0][1].map(v => v[0])); for (const e of l){ if (!within(e[0])) continue; for (const v of e[1]) if (!seen.has(v[0])){ seen.add(v[0]); out[s].push(v[0]); out.role[v[0]] = v[1]; } } }); return out; }
  // the presentation's common part: the match, its sides and kits (the same as a match without the rules)
  function subsBase(state, home, away, matchId, competition){
    const homeId = 'club-'+home.id, awayId = 'club-'+away.id;
    return { schemaVersion: MD.SCHEMA_VERSION, matchId, seed: MD.hashString(matchId), competition,
      teams: { home: { id: homeId, clubId: home.id, name: home.name, short: home.short, kit: kitFor(home) }, away: { id: awayId, clubId: away.id, name: away.name, short: away.short, kit: kitFor(away) } } }; }
  // Stage Q, Q-c2, step 4: what a match about to be played will look like, before it is played: its id, the seed its stands are
  // drawn from, and the two shirts' colours after any clash (exactly as capture() will make them). Read only, and no random number
  // is drawn. home and away are the clubs; comp is 'league' or 'cup-' + the cup's key, as in the match's id.
  function openingLook(state, home, away, comp, season, week){
    const matchId = ['s'+(season||state.season), 'w'+(week||state.week), home.id, away.id, comp].join('-');
    const p = { teams: { home: { kit: kitFor(home) }, away: { kit: kitFor(away) } } }; kitsOf(p);
    return { matchId, seed: MD.hashString(matchId), colours: [p.teams.home.kit.primary, p.teams.away.kit.primary] };
  }
  function kitsOf(p){ const spare = SPARE_KITS.map(k => ({ primary: k[0], secondary: k[1], pattern:'plain', changed: true })), swapped = k => ({ primary: k.secondary, secondary: k.primary, pattern:'plain', changed: true });
    if (pitchGreen(p.teams.home.kit)){ const own = p.teams.home.kit; p.teams.home.kit = [swapped(own)].concat(spare).find(k => !pitchGreen(k)) || own; }
    const hk = p.teams.home.kit, own = p.teams.away.kit; if (kitsClash(hk, own) || pitchGreen(own)) p.teams.away.kit = [swapped(own)].concat(spare).find(k => !kitsClash(hk, k) && !pitchGreen(k)) || swapped(own); }
  const planOf = t => t? Object.freeze({ m: t.m|0, p: t.p|0, r: t.r|0, s: t.s|0 }) : null;
  const sideId = (ids, side) => side==='H'? ids.home : ids.away;
  // The first half, from the first-half record `f` (record.S.first) and the match's sides. ids: the two team ids.
  function firstHalf(state, home, away, f, matchId, competition, who){
    who = who || whoFrom(state, null);
    const p = subsBase(state, home, away, matchId, competition), ids = { home: p.teams.home.id, away: p.teams.away.id };
    // the men who came on in the first half (the record was taken at half-time, before any half-time change), in the order they came on
    const log = f.slots, ent = entries(log, mm => mm > 0 && mm <= 45);
    p.players = subsPlayers(state, ids, f, log, f.bench, ent, who);
    const has = new Set(p.players.map(x => x.id)), pid = id => has.has(String(id))? String(id) : null, nm = id => { const q = who(id); if (q && q.name) return q.name; const x = p.players.find(y => y.id===String(id)); return x? x.name : ''; };
    const scorers = f.scorers.map((s, i) => ({ eventId: 'goal-'+(i+1), teamId: sideId(ids, s[0]), playerId: pid(s[1]), playerName: nm(s[1]), minute: s[2], period: 'regulation' }));
    const cards = f.cards.map((c, i) => ({ eventId: 'card-'+(i+1), teamId: sideId(ids, c[0]), playerId: pid(c[1]), playerName: nm(c[1]), minute: c[2], card: c[3]==='R'? 'red' : 'yellow' }));
    const rows = (f.st && f.st.sp && ENG && ENG.setPieceRows)? ENG.setPieceRows({ sp: f.st.sp }) : null;
    p.period = { regulationMinutes: 90, hasExtraTime: false, hasPenalties: false };
    p.official = { homeGoals: f.g[0], awayGoals: f.g[1], scorers, extra: null, penaltiesWinnerTeamId: null, cards,
      injuries: f.injuries.map(x => ({ playerId: String(x[1]), name: nm(x[1]), teamId: sideId(ids, x[0]), weeks: x[3] })), attendance: null, aggregate: null, winnerTeamId: null,
      ...(B2ON()? { setPieces: rows? rows.map(e => Object.assign({}, e, { teamId: e.side==='H'? ids.home : ids.away, minute: e.min, takerId: String(e.taker), fouledId: e.fouled? String(e.fouled) : null, foulerId: String(e.fouler) })) : null,
        shots: f.st? Object.fromEntries(Object.keys(f.st.sh).map(id => [String(id), [f.st.sh[id], f.st.so[id]]])) : null, shootOut: null } : {}) };
    { const inc = incidentsOf(f.inc, ids); if (inc) p.official.incidents = inc; }   // (Stage D: the first half's, settled at half-time)
    { const dr = dramaOf(f.dr, ids); if (dr) p.official.drama = dr; }   // (Stage D, D-b: the first half's, settled at half-time)
    p.tactics = Object.freeze({ home: planOf(f.plans[0]), away: planOf(f.plans[1]), possession: (typeof f.poss==='number' && f.poss > 0 && f.poss < 1)? f.poss : 0.5 });
    const changes = [], inj = [];
    f.sides.forEach((sd, s) => { for (const c of sd.changes) if (c[3]!=='half-time') changes.push({ minute: c[0], teamId: s? ids.away : ids.home, onId: String(c[1]), offId: String(c[2]), why: c[3] }); });
    for (const x of f.injuries) inj.push({ minute: x[2], teamId: sideId(ids, x[0]), playerId: String(x[1]) });
    const spans = {}; f.sides.forEach(sd => { for (const x of sd.men) spans[String(x[0])] = [x[2], x[3]===null || x[3]===undefined? 45 : Math.min(45, x[3])]; });
    p.subs = { range: [0, 45*60], changes, injuries: inj, spans, slots: log, part: 1 };
    kitsOf(p); p.events = null;
    return p; }
  // The second half (with extra time and the shoot-out), from the finished record: everything up to half-time is known to it and
  // used only for where things stand at the restart (the score, the men on the pitch, who has been sent off).
  function secondHalf(state, m, matchId, competition, whole, who){
    const p = subsBase(state, m.home, m.away, matchId, competition), ids = { home: p.teams.home.id, away: p.teams.away.id };
    p.seed = MD.hashString(matchId + ':second-half');
    const log = m.S.slots, ent = entries(log, mm => mm > 0);
    p.players = subsPlayers(state, ids, m.S.first, log, m.S.bench, ent, who);
    // each man's place at the restart: the half-time line-ups (after the managers' decisions)
    const at45 = [slotsAt(log[0], 45), slotsAt(log[1], 45)]; for (const pl of p.players){ const s = pl.teamId===ids.home? 0 : 1, r = at45[s][pl.id]; if (r) pl.role = r; }
    p.period = whole.period; p.official = Object.assign({}, whole.official);
    if (p.official.setPieces) p.official.setPieces = p.official.setPieces.filter(e => e.minute > 45);
    if (p.official.incidents) p.official.incidents = p.official.incidents.filter(e => e.minute > 45);
    if (p.official.drama) p.official.drama = p.official.drama.filter(e => e.minute > 45);
    if (p.official.shots && m.S.first.st){ const f = m.S.first.st, sh = {}; for (const id in p.official.shots){ const r = p.official.shots[id]; sh[id] = [Math.max(0, r[0] - (f.sh[id]||0)), Math.max(0, r[1] - (f.so[id]||0))]; } p.official.shots = sh; }
    const ht = m.S.halfTime || [null, null], plan0 = m.S.plans || [m.tH, m.tA];
    p.tactics = Object.freeze({ home: planOf((ht[0] && ht[0].plan) || plan0[0]), away: planOf((ht[1] && ht[1].plan) || plan0[1]), possession: (typeof m.poss==='number' && m.poss > 0 && m.poss < 1)? m.poss : 0.5 });
    const changes = [], inj = [];
    m.S.changes.forEach((list, s) => { for (const c of list) if (c.why==='half-time' || c.min > 45) changes.push({ minute: c.min, teamId: s? ids.away : ids.home, onId: String(c.on), offId: String(c.off), why: c.why }); });
    for (const x of m.S.injuries) if (x.min > 45) inj.push({ minute: x.min, teamId: sideId(ids, x.side), playerId: String(x.id) });
    const spans = {}; for (const id in m.S.spans) spans[String(id)] = m.S.spans[id].slice();
    p.subs = { range: [45*60, null], changes, injuries: inj, spans, slots: log, part: 2 };
    p.teams = whole.teams; p.events = null;
    return p; }
  // the match id and competition of a match under way (from what it was played to) or finished (from its record)
  function subsIdOf(state, home, away, comp, info){ const key = String(comp||'league').replace(/-final$/, ''), cups = ENG && ENG.CFG.CUPS, euro = ENG && ENG.CFG.EURO.comps;
    const tag = key==='league'? 'league' : (cups && cups[key])? 'cup-'+key : (euro && euro[key])? 'euro-'+key : 'league';
    return ['s'+(info.season||state.season), 'w'+(info.week||state.week), home.id, away.id, tag].join('-'); }
  // A finished match with the rules on: the presentation of the whole match, with its two halves for the timeline to build.
  function captureSubs(state, m, info, whole){
    const comp = m._mp && m._mp.opts? m._mp.opts.comp : (m.euro? m.euro.comp : m.cupKey || 'league');
    const matchId = subsIdOf(state, m.home, m.away, comp, info||{});
    const who = whoFrom(state, menOf(m));   // (Q8: the men from the match's own record first)
    const p1 = firstHalf(state, m.home, m.away, m.S.first, matchId, whole.competition, who), p2 = secondHalf(state, m, matchId, whole.competition, whole, who);
    const ids = { home: whole.teams.home.id, away: whole.teams.away.id };
    // the whole match: every man who played; the record's own figures; the two halves
    const p = Object.assign({}, whole, { matchId, seed: MD.hashString(matchId), players: p2.players.map(x => Object.assign({}, x)) });
    // each man's place at kick-off for the whole match's list (the scene moves them through the match by the record's log)
    const at0 = [slotsAt(m.S.slots[0], 0), slotsAt(m.S.slots[1], 0)]; for (const pl of p.players){ const r = at0[pl.teamId===ids.home? 0 : 1][pl.id]; if (r) pl.role = r; }
    const changes = [], inj = [];
    m.S.changes.forEach((list, s) => { for (const c of list) changes.push({ minute: c.min, teamId: s? ids.away : ids.home, onId: String(c.on), offId: String(c.off), why: c.why }); });
    for (const x of m.S.injuries) inj.push({ minute: x.min, teamId: sideId(ids, x.side), playerId: String(x.id) });
    const spans = {}; for (const id in m.S.spans) spans[String(id)] = m.S.spans[id].slice();
    p.subs = { range: null, changes, injuries: inj, spans, slots: m.S.slots, halfTime: m.S.halfTime || [null, null], halves: [p1, p2] };
    return p; }
  // The first half of a match under way at half-time (step 1 of the week): `v` is what Engine.subsWeekView gives for it.
  function captureFirstHalf(state, v, info){
    const home = state.clubs[v.home], away = state.clubs[v.away], matchId = subsIdOf(state, home, away, v.comp, info||{});
    const competition = (info && info.competition) || { kind: 'league', key: 'league', name: 'League', division: home.div };
    return Object.freeze(firstHalf(state, home, away, v.first, matchId, competition)); }

  MD.capture = capture; MD.openingLook = openingLook; MD.menOf = menOf; MD.kitFor = kitFor; MD.captureSubs = captureSubs; MD.captureFirstHalf = captureFirstHalf; MD.KITS = KITS; MD.shirtColours = shirtColours; MD.kitsClash = kitsClash; MD.coloursAlike = similar; MD.rgbOf = rgb;
})(typeof window!=='undefined'? window : globalThis);
