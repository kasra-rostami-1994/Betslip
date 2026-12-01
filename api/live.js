// نتایج را هم‌زمان از چند منبع می‌گیرد. نتیجه همیشه «وقت قانونی» است؛ over=1 یعنی ۹۰ دقیقه تمام شده، w برندهٔ نهایی (برای شرط صعود).
const { kv } = require('./_lib');
const iso = (d) => d.toISOString().slice(0, 10);
const get = async (u, h) => { const r = await fetch(u, { headers: h, signal: AbortSignal.timeout(7000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
const LEAGUES = ['tur.1','tur.2','cze.1','cze.2','bel.1','ned.1','ned.2','por.1','fra.1','fra.2','ger.1','ger.2','ita.1','ita.2','esp.1','esp.2','eng.1','eng.2','eng.3','aut.1','den.1','gre.1','nor.1','pol.1','rou.1','sco.1','srb.1','swe.1','sui.1','irn.1'];
const espnEv = (e) => {
  const comp = e.competitions[0], c = comp.competitors, H = c.find((x) => x.homeAway == 'home'), A = c.find((x) => x.homeAway == 'away'), S = e.status;
  const nm0 = S.type.name || '', bad = /POSTPON|CANCEL|ABANDON|FORFEIT/i.test(nm0) || (S.type.state == 'post' && S.type.completed === false), ext = !bad && (S.period > 2 || /AET|PEN|EXTRA/i.test(nm0));
  const reg = (x) => (x.linescores || []).slice(0, 2).reduce((p, y) => p + (+y.value || 0), 0);
  const use = ext && (H.linescores || []).length >= 2;
  const goals = (comp.details || []).filter((d) => d.scoringPlay).map((d) => ({ m: (d.clock && d.clock.displayValue) || '', n: (d.athletesInvolved && d.athletesInvolved[0] && d.athletesInvolved[0].displayName) || '', f: d.ownGoal ? 'OG' : d.penaltyKick ? 'P' : '' }));
  const league = (e.leagues && e.leagues[0]) || {}; const country = league.country || {}; const seasonSlug = e.season && e.season.slug || ''; const leagueName = seasonSlug.replace(/^\d{4}-\d{2}-/, '').replace(/-/g, ' ').replace(/\b\w/g, x => x.toUpperCase()) || league.name || comp.name || ''; const stageName = /league phase|final stage|playoff|round|group|quarter|semi|final/i.test(league.name || '') ? league.name : ''; 
  return { home: H.team.displayName, away: A.team.displayName, homeLogo: H.team.logo || (H.team.logos && H.team.logos[0] && H.team.logos[0].href) || '', awayLogo: A.team.logo || (A.team.logos && A.team.logos[0] && A.team.logos[0].href) || '', leagueLogo: (league.logos && league.logos[0] && league.logos[0].href) || '', country: country.name || league.countryName || '', countryCode: country.abbreviation || country.code || '', lg: leagueName, tournament: comp.notes && comp.notes[0] && comp.notes[0].headline || '', round: stageName, t: e.date, st: bad ? 'pre' : S.type.state, h: use ? reg(H) : +H.score || 0, a: use ? reg(A) : +A.score || 0, clk: bad ? nm0.replace('STATUS_', '') : S.type.shortDetail, pp: bad ? 1 : 0, min: parseInt(S.displayClock) || 0, over: ext ? 1 : 0, aet: ext && S.type.state == 'post' ? 1 : 0, w: H.winner ? 1 : A.winner ? 2 : 0, goals };
};
module.exports = async (q, s) => {
  // Keep a useful recent-results window as well as upcoming fixtures.
  const days = Array.from({ length: 11 }, (_, i) => new Date(Date.now() + (i - 7) * 864e5));
  const nearDays = days.slice(7);
  const SOFA_BASE = 'https://api.sofascore.com/api/v1';
  const SOFA_FALLBACK = 'https://www.sofascore.com/api/v1';
  const sofaGet = async (path) => {
    const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36', Accept: 'application/json, text/plain, */*', Referer: 'https://www.sofascore.com/', Origin: 'https://www.sofascore.com' };
    let last;
    for (const base of [SOFA_BASE, SOFA_FALLBACK]) {
      try { return await get(base + path, headers); }
      catch (err) { last = err; }
    }
    throw last || new Error('Sofascore unavailable');
  };
  const mapSofaEvent = (e) => {
    if (!e || !e.homeTeam || !e.awayTeam || !e.startTimestamp) return null;
    const status = e.status || {}, type = String(status.type || '').toLowerCase();
    const description = String(status.description || '');
    const code = Number(status.code);
    const finished = type === 'finished';
    const inProgress = type === 'inprogress';
    const hs = e.homeScore || {}, as = e.awayScore || {};
    const hasNormalTime = hs.normaltime != null && as.normaltime != null;
    const useNormalTime = finished && hasNormalTime;
    const extraTime = [110, 120].includes(code) || /after extra time|after penalties|penalty shootout/i.test(description);
    const periodStart = Number((e.time && e.time.currentPeriodStartTimestamp) || e.currentPeriodStartTimestamp || 0);
    const minute = inProgress && periodStart
      ? Math.max(0, Math.floor(Date.now() / 1000 - periodStart) + (code === 7 ? 45 : 0))
      : 0;
    const unique = e.tournament && e.tournament.uniqueTournament;
    const category = e.tournament && e.tournament.category;
    const score = (side) => {
      const value = useNormalTime ? side.normaltime : (side.current != null ? side.current : side.display);
      return value == null ? 0 : Number(value) || 0;
    };
    return {
      home: e.homeTeam.name || e.homeTeam.shortName || '',
      away: e.awayTeam.name || e.awayTeam.shortName || '',
      t: new Date(Number(e.startTimestamp) * 1000).toISOString(),
      st: finished ? 'post' : inProgress ? 'in' : 'pre',
      h: score(hs),
      a: score(as),
      clk: description,
      min: minute,
      over: useNormalTime ? 1 : 0,
      aet: finished && extraTime ? 1 : 0,
      w: e.winnerCode === 1 ? 1 : e.winnerCode === 2 ? 2 : 0,
      lg: (e.tournament && e.tournament.name) || '',
      tournament: (unique && unique.name) || (e.tournament && e.tournament.name) || '',
      round: (e.roundInfo && (e.roundInfo.name || (e.roundInfo.round ? 'Round ' + e.roundInfo.round : ''))) || '',
      country: (category && category.name) || '',
      countryCode: (category && category.alpha2) || '',
      homeLogo: e.homeTeam.id ? 'https://www.sofascore.com/api/v1/team/' + e.homeTeam.id + '/image' : '',
      awayLogo: e.awayTeam.id ? 'https://www.sofascore.com/api/v1/team/' + e.awayTeam.id + '/image' : '',
      leagueLogo: unique && unique.id ? 'https://www.sofascore.com/api/v1/unique-tournament/' + unique.id + '/image' : '',
      providerId: e.id || null,
      customId: e.customId || '',
      statusCode: Number.isFinite(code) ? code : null
    };
  };
  const rng = iso(days[0]).replace(/-/g, '') + '-' + iso(days[days.length - 1]).replace(/-/g, '');
  // Optional Sofascore event inspection: /api/live?sofaEventId=123
  // Uses the documented event, incidents, and graph endpoints only on explicit request.
  const sofaEventId = q.query && q.query.sofaEventId;
  if (sofaEventId != null) {
    const id = String(sofaEventId);
    if (!/^\d{1,12}$/.test(id)) return s.status(400).json({ error: 'Invalid Sofascore event ID' });
    if (process.env.SOFASCORE_ENABLED !== 'true') return s.status(503).json({ error: 'Sofascore source is disabled' });
    const results = await Promise.allSettled([
      sofaGet('/event/' + id),
      sofaGet('/event/' + id + '/incidents'),
      sofaGet('/event/' + id + '/graph')
    ]);
    if (results[0].status !== 'fulfilled') {
      return s.status(502).json({ provider: 'Sofascore', error: String(results[0].reason && results[0].reason.message || 'Event lookup failed') });
    }
    return s.json({
      provider: 'Sofascore',
      event: results[0].value.event || null,
      incidents: results[1].status === 'fulfilled' ? (results[1].value.incidents || []) : [],
      graphPoints: results[2].status === 'fulfilled' ? (results[2].value.graphPoints || []) : [],
      warnings: results.slice(1).map((r, i) => r.status === 'rejected' ? (i === 0 ? 'incidents' : 'graph') + ': ' + String(r.reason && r.reason.message || 'request failed') : null).filter(Boolean),
      at: Date.now()
    });
  }
  const B = 'https://site.api.espn.com/apis/site/v2/sports/soccer/';
  const src = {
    espn: async () => {
      const jobs = [...days.map((d) => get(B + 'all/scoreboard?limit=1000&dates=' + iso(d).replace(/-/g, ''))), ...LEAGUES.map((l) => get(B + l + '/scoreboard?limit=300&dates=' + rng).then((j) => ({ ...j, _lg: (j.leagues && j.leagues[0] && j.leagues[0].name) || '', _code: l.slice(0, 3) })).catch(() => null))];
      const out = new Map();
      const countryByCode = { tur: ['Türkiye','TR'], cze: ['Czechia','CZ'], bel: ['Belgium','BE'], ned: ['Netherlands','NL'], por: ['Portugal','PT'], fra: ['France','FR'], ger: ['Germany','DE'], ita: ['Italy','IT'], esp: ['Spain','ES'], eng: ['England','GB'], aut: ['Austria','AT'], den: ['Denmark','DK'], gre: ['Greece','GR'], nor: ['Norway','NO'], pol: ['Poland','PL'], rou: ['Romania','RO'], sco: ['Scotland','GB'], srb: ['Serbia','RS'], swe: ['Sweden','SE'], sui: ['Switzerland','CH'], irn: ['Iran','IR'] };
      const countryByLeague = { 'english premier league': ['England','GB'], 'laliga': ['Spain','ES'], 'spanish la liga': ['Spain','ES'], 'german bundesliga': ['Germany','DE'], 'italian serie a': ['Italy','IT'], 'french ligue 1': ['France','FR'], 'turkish super lig': ['Türkiye','TR'], 'belgian pro league': ['Belgium','BE'], 'dutch eredivisie': ['Netherlands','NL'], 'portuguese primeira liga': ['Portugal','PT'], 'czech first league': ['Czechia','CZ'], 'scottish premiership': ['Scotland','GB'], 'uefa champions league': ['Europe','EU'], 'uefa europa league': ['Europe','EU'], 'uefa conference league': ['Europe','EU'] };
      (await Promise.allSettled(jobs)).forEach((r) => { if (r.status == 'fulfilled' && r.value) (r.value.events || []).forEach((e) => { try { const v = espnEv(e); v.lg = r.value._lg || v.lg || ''; const cm = countryByCode[r.value._code] || countryByLeague[String(v.lg || '').toLowerCase()]; if (cm && !v.country) { v.country = cm[0]; v.countryCode = cm[1]; } out.set(v.home + '|' + v.away + '|' + v.t, v); } catch (x) {} }); });
      if (!out.size) throw new Error('بدون نتیجه');
      return [...out.values()];
    },
    sofa: async () => {
      // Documented Sofascore scheduled-events endpoint. Keep this unofficial provider
      // isolated so a failure never prevents other football sources from loading.
      const js = await Promise.all(nearDays.map((d) => sofaGet('/sport/football/scheduled-events/' + iso(d))));
      return js.flatMap((j) => (j.events || []).map(mapSofaEvent).filter(Boolean));
    },
    fd: async () => { // اختیاری: football-data.org
      if (!process.env.FOOTBALL_DATA_KEY) throw new Error('بدون کلید');
      const j = await get(`https://api.football-data.org/v4/matches?dateFrom=${iso(days[0])}&dateTo=${iso(days[3])}`, { 'X-Auth-Token': process.env.FOOTBALL_DATA_KEY });
      return j.matches.map((m) => { const sc = m.score || {}, rt = sc.regularTime, x = sc.duration && sc.duration != 'REGULAR'; return { home: m.homeTeam.name, away: m.awayTeam.name, t: m.utcDate, st: m.status == 'FINISHED' ? 'post' : ['IN_PLAY', 'PAUSED'].includes(m.status) ? 'in' : 'pre', h: (rt ? rt.home : sc.fullTime.home) ?? 0, a: (rt ? rt.away : sc.fullTime.away) ?? 0, clk: m.status == 'PAUSED' ? 'HT' : '', min: 0, over: x ? 1 : 0, aet: x && m.status == 'FINISHED' ? 1 : 0, w: sc.winner == 'HOME_TEAM' ? 1 : sc.winner == 'AWAY_TEAM' ? 2 : 0, lg: (m.competition && m.competition.name) || '', homeLogo: m.homeTeam && m.homeTeam.crest || '', awayLogo: m.awayTeam && m.awayTeam.crest || '', leagueLogo: m.competition && m.competition.emblem || '', country: m.area && m.area.name || '', countryCode: m.area && m.area.code || '', tournament: m.competition && m.competition.name || '', round: m.matchday ? 'Matchday ' + m.matchday : '' }; });
    },
    apif: async () => { // اختیاری: API-Football؛ فقط وقتی کلاینت بازی پیدانشده دارد، با کش Redis
      const key = process.env.APIFOOTBALL_KEY;
      if (!key) throw new Error('بدون کلید');
      if (!q.query || q.query.apif !== '1') return [];
      const ck = 'betslip:apif';
      try { const c = await kv(['GET', ck]); if (c) return JSON.parse(c); } catch (x) {}
      const js = await Promise.all(nearDays.slice(0, 2).map((d) => get('https://v3.football.api-sports.io/fixtures?date=' + iso(d), { 'x-apisports-key': key })));
      js.forEach((j) => { const er = j.errors; if (er && Object.keys(er).length) throw new Error(Object.values(er)[0]); });
      const out = js.flatMap((j) => (j.response || []).map((f) => {
        const S = f.fixture.status.short, x = ['AET', 'PEN', 'ET', 'BT', 'P'].includes(S), ft = f.score && f.score.fulltime;
        return { home: f.teams.home.name, away: f.teams.away.name, t: f.fixture.date, st: ['FT', 'AET', 'PEN'].includes(S) ? 'post' : ['NS', 'TBD', 'PST', 'CANC', 'ABD', 'AWD', 'WO'].includes(S) ? 'pre' : 'in', h: (x && ft && ft.home != null ? ft.home : f.goals.home) ?? 0, a: (x && ft && ft.away != null ? ft.away : f.goals.away) ?? 0, clk: S, min: f.fixture.status.elapsed || 0, over: x ? 1 : 0, aet: ['AET', 'PEN'].includes(S) ? 1 : 0, w: f.teams.home.winner ? 1 : f.teams.away.winner ? 2 : 0, lg: (f.league && f.league.name) || '' };
      }));
      try { await kv(['SET', ck, JSON.stringify(out), 'EX', String(+process.env.APIF_CACHE_SEC || 600)]); } catch (x) {}
      return out;
    },
    sportscore: async () => {
      const mapMatch = (m) => {
        if (!m || typeof m !== 'object') return null;
        const teamName = (v) => typeof v === 'string' ? v : v && (v.name || v.team_name || v.display_name) || '';
        const home = teamName(m.home || m.homeTeam || m.home_team);
        const away = teamName(m.away || m.awayTeam || m.away_team);
        const statusValue = m.status && typeof m.status === 'object' ? (m.status.type || m.status.name || m.status.short || m.status.description || '') : m.status;
        const status = String(statusValue || m.status_text || '').toLowerCase();
        const score = m.score || {};
        const hs = m.home_score ?? score.home ?? score.home_score;
        const as = m.away_score ?? score.away ?? score.away_score;
        const t = m.time || m.start_time || m.date || m.kickoff || m.startTime;
        if (!home || !away || !t) return null;
        return { home, away, t, st: /finished|ended|full.?time|^ft$|^aet$|^pen$/.test(status) ? 'post' : /live|inprogress|in.progress|^1h$|^2h$|^ht$/.test(status) ? 'in' : 'pre', h: hs == null ? 0 : +hs, a: as == null ? 0 : +as, clk: m.status_text || statusValue || '', min: +(m.live_minute || m.minute || 0), over: /aet|extra.?time|pen/.test(status) ? 1 : 0, aet: /aet|pen/.test(status) ? 1 : 0, w: m.winner === 'home' || m.home_winner ? 1 : m.winner === 'away' || m.away_winner ? 2 : /finished|ended|full.?time|^ft$|^aet$|^pen$/.test(status) && hs != null && as != null && +hs !== +as ? (+hs > +as ? 1 : 2) : 0, lg: teamName(m.competition) || m.competition_name || '', homeLogo: (m.home && typeof m.home === 'object' && (m.home.logo || m.home.badge || m.home.image)) || (m.homeTeam && (m.homeTeam.logo || m.homeTeam.badge || m.homeTeam.image)) || m.home_logo || '', awayLogo: (m.away && typeof m.away === 'object' && (m.away.logo || m.away.badge || m.away.image)) || (m.awayTeam && (m.awayTeam.logo || m.awayTeam.badge || m.awayTeam.image)) || m.away_logo || '', leagueLogo: m.competition_logo || (m.competition && typeof m.competition === 'object' && (m.competition.logo || m.competition.image)) || '', country: m.country_name || (m.country && (typeof m.country === 'string' ? m.country : m.country.name)) || '', countryCode: m.country_code || (m.country && m.country.code) || '', tournament: teamName(m.tournament) || m.tournament_name || teamName(m.competition) || m.competition_name || '', round: m.round || m.stage || '', url: m.url || '' };
      };
      const j = await get('https://sportscore.com/api/widget/matches/?sport=football&limit=50&src=betslip');
      const rows = Array.isArray(j.matches) ? j.matches : [];
      const out = rows.map(mapMatch).filter(Boolean);

      // The public list is capped at 50. For unmatched bet legs, ask the documented
      // single-match endpoint directly so older/non-prominent fixtures are not missed.
      const requests = String(q.query && q.query.lookup || '').split('|').filter(Boolean).slice(0, 4);
      const slugify = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const slugs = new Set();
      requests.forEach((item) => {
        const parts = item.split('~');
        if (parts.length !== 2) return;
        const home = slugify(parts[0]), away = slugify(parts[1]);
        if (!home || !away) return;
        const base = home + '-vs-' + away;
        slugs.add(base);
        if (base.includes('prague')) slugs.add(base.replace(/prague/g, 'praha'));
        if (base.includes('praha')) slugs.add(base.replace(/praha/g, 'prague'));
      });
      const details = await Promise.allSettled([...slugs].map(async (slug) => {
        const cacheKey = 'betslip:sportscore:match:' + slug;
        try {
          const cached = await kv(['GET', cacheKey]);
          if (cached) return JSON.parse(cached);
        } catch (x) {}
        const detail = await get('https://sportscore.com/api/widget/match/?sport=football&slug=' + encodeURIComponent(slug) + '&src=betslip');
        try { await kv(['SET', cacheKey, JSON.stringify(detail), 'EX', '300']); } catch (x) {}
        return detail;
      }));
      const appendMatches = (detail) => {
        if (!detail || typeof detail !== 'object') return;
        const candidates = [detail.match, detail.data && detail.data.match, detail.data, detail.event, detail.matches, detail.fixtures, detail.events, detail.team && detail.team.matches, detail];
        candidates.forEach((candidate) => {
          const list = Array.isArray(candidate) ? candidate : candidate && typeof candidate === 'object' ? [candidate] : [];
          list.map(mapMatch).filter(Boolean).forEach((match) => {
            if (!out.some((e) => e.home === match.home && e.away === match.away && Math.abs(Date.parse(e.t) - Date.parse(match.t)) < 6 * 36e5)) out.push(match);
          });
        });
      };
      details.forEach((result) => { if (result.status === 'fulfilled') appendMatches(result.value); });

      // Team fixtures are a second fallback when the single-match slug is not indexed.
      const teamSlugs = new Set();
      requests.forEach((item) => item.split('~').forEach((name) => {
        const base = slugify(name);
        if (!base) return;
        teamSlugs.add(base);
        if (base.startsWith('fc-')) teamSlugs.add(base.slice(3));
        if (base.includes('prague')) teamSlugs.add(base.replace(/prague/g, 'praha'));
        if (base.includes('praha')) teamSlugs.add(base.replace(/praha/g, 'prague'));
      }));
      const teamResults = await Promise.allSettled([...teamSlugs].slice(0, 8).map(async (slug) => {
        const cacheKey = 'betslip:sportscore:team:' + slug;
        try {
          const cached = await kv(['GET', cacheKey]);
          if (cached) return JSON.parse(cached);
        } catch (x) {}
        const detail = await get('https://sportscore.com/api/widget/team/?sport=football&slug=' + encodeURIComponent(slug) + '&limit=30&src=betslip');
        try { await kv(['SET', cacheKey, JSON.stringify(detail), 'EX', '300']); } catch (x) {}
        return detail;
      }));
      teamResults.forEach((result) => { if (result.status === 'fulfilled') appendMatches(result.value); });
      return out;
    },
    openligadb: async () => {
      const leagues = ['bl1', 'bl2', 'bl3', 'dfb'];
      const js = await Promise.all(leagues.map((l) => get('https://api.openligadb.de/getmatchdata/' + l)));
      const from = days[0].getTime(), to = days[3].getTime() + 864e5;
      return js.flatMap((rows) => (Array.isArray(rows) ? rows : []).filter((m) => { const t = Date.parse(m.matchDateTimeUTC || m.matchDateTime || ''); return Number.isFinite(t) && t >= from && t < to; }).map((m) => {
        const results = Array.isArray(m.matchResults) ? m.matchResults : [];
        const normal = results.find((r) => r.resultTypeID === 2) || results[results.length - 1] || {};
        return { home: m.team1 && m.team1.teamName, away: m.team2 && m.team2.teamName, t: m.matchDateTimeUTC || m.matchDateTime, st: m.matchIsFinished ? 'post' : 'pre', h: normal.pointsTeam1 == null ? 0 : +normal.pointsTeam1, a: normal.pointsTeam2 == null ? 0 : +normal.pointsTeam2, clk: m.matchIsFinished ? 'Finished' : '', min: 0, over: 0, aet: 0, w: 0, lg: m.leagueName || '', homeLogo: m.team1 && m.team1.teamIconUrl || '', awayLogo: m.team2 && m.team2.teamIconUrl || '', tournament: m.leagueName || '', country: 'Germany' };
      }).filter((m) => m.home && m.away && m.t));
    },
    soccerdata: async () => {
      const key = process.env.SOCCER_DATA_KEY;
      if (!key) throw new Error('بدون کلید SOCCER_DATA_KEY');
      const u = 'https://api.soccer-data.co/v1/matches?date_from=' + iso(days[0]) + '&date_to=' + iso(days[3]) + '&per_page=100';
      const j = await get(u, { 'X-Api-Key': key, Accept: 'application/json' });
      const rows = Array.isArray(j.data) ? j.data : [];
      return rows.map((m) => {
        const status = String(m.status || '').toLowerCase(), score = m.score || {}, live = m.live || {};
        const extra = !!(score.went_to_extra_time || score.went_to_penalties || score.after_extra_time || score.penalty_shootout);
        return { home: m.home_team && m.home_team.name, away: m.away_team && m.away_team.name, t: m.utc_date, st: status === 'finished' ? 'post' : status === 'live' ? 'in' : 'pre', h: score.home == null ? 0 : +score.home, a: score.away == null ? 0 : +score.away, clk: live.match_status || '', min: +live.elapsed_minutes || 0, over: extra ? 1 : 0, aet: status === 'finished' && extra ? 1 : 0, w: score.winner === 'home' ? 1 : score.winner === 'away' ? 2 : 0, lg: m.competition && m.competition.name || '', homeLogo: m.home_team && (m.home_team.logo || m.home_team.logo_url || m.home_team.image) || '', awayLogo: m.away_team && (m.away_team.logo || m.away_team.logo_url || m.away_team.image) || '', leagueLogo: m.competition && (m.competition.logo || m.competition.logo_url) || '', country: m.competition && (m.competition.country || m.competition.country_name) || '', tournament: m.competition && m.competition.name || '', round: m.round || m.stage || '', providerId: m.id };
      }).filter((m) => m.home && m.away && m.t);
    },
    forebet: async () => { if (process.env.FOREBET_ENABLED !== 'true') throw new Error('غیرفعال: دسترسی خودکار Forebet با HTTP 403 مواجه شد و API عمومی/مجوز بازاستفاده تأیید نشده است'); throw new Error('Forebet access requires a licensed/approved data endpoint; scraping is intentionally not implemented'); },
    tsdb: async () => (await Promise.all(nearDays.map((d) => get('https://www.thesportsdb.com/api/v1/json/' + encodeURIComponent(process.env.THESPORTSDB_API_KEY || '123') + '/eventsday.php?s=Soccer&d=' + iso(d))))).flatMap((j) => (j.events || []).map((e) => {
      const S = e.strStatus || '';
      return { home: e.strHomeTeam, away: e.strAwayTeam, homeLogo: e.strHomeTeamBadge || '', awayLogo: e.strAwayTeamBadge || '', leagueLogo: e.strLeagueBadge || '', country: e.strCountry || '', tournament: e.strLeague || '', round: e.strSeason || '', t: e.strTimestamp ? e.strTimestamp.replace(/Z?$/, 'Z') : null, st: /^(FT|AET|PEN|Match Finished)/i.test(S) ? 'post' : (!S || /^(NS|TBD)|not started|postpon|cancel|abandon|susp/i.test(S)) ? 'pre' : 'in', h: +e.intHomeScore || 0, a: +e.intAwayScore || 0, clk: S, min: 0 };
    })),
  };
  const gated = { sportscore: 'SPORTSCORE_ENABLED', openligadb: 'OPENLIGADB_ENABLED', soccerdata: 'SOCCER_DATA_ENABLED', forebet: 'FOREBET_ENABLED', sofa: 'SOFASCORE_ENABLED' };
  const names = Object.keys(src).filter((n) => !gated[n] || process.env[gated[n]] === 'true');
  const res = await Promise.allSettled(names.map((n) => src[n]()));
  const events = [], sources = [];
  res.forEach((r, i) => {
    const ok = r.status == 'fulfilled';
    sources.push({ n: names[i], ok, c: ok ? r.value.length : 0, e: ok ? '' : String(r.reason.message) });
    if (ok) r.value.forEach((e) => events.push({ ...e, s: names[i], p: i }));
  });
  if (q.query && q.query.q) { // تشخیص: /api/live?q=pendik
    const k = String(q.query.q).toLowerCase();
    return s.json({ sources, found: events.filter((e) => (e.home + ' ' + e.away).toLowerCase().includes(k)).map(({ goals, ...e }) => e) });
  }
  s.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  s.json({ events, sources, at: Date.now() });
};