// نتایج را هم‌زمان از چند منبع می‌گیرد. نتیجه همیشه «وقت قانونی» است؛ over=1 یعنی ۹۰ دقیقه تمام شده، w برندهٔ نهایی (برای شرط صعود).
const { kv } = require('./_lib');
const { footballSources, nbaGames, collegeFootballGames, oddsPapi, cached } = require('./_providers');
const iso = (d) => d.toISOString().slice(0, 10);
const get = async (u, h) => { const r = await fetch(u, { headers: h, signal: AbortSignal.timeout(7000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); };
const normalizeTimestamp = (value) => {
  if (value == null || value === '') return value;
  if (typeof value === 'number' || /^\\d{10,13}$/.test(String(value).trim())) {
    const n = Number(value);
    if (!Number.isFinite(n)) return value;
    const ms = String(value).trim().length >= 13 || n > 1e12 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isFinite(d.getTime()) ? d.toISOString() : value;
  }
  const raw = String(value).trim();
  if (/^\\d{4}-\\d{2}-\\d{2}[T ]\\d{2}:\\d{2}(?::\\d{2}(?:\\.\\d+)?)?$/.test(raw)) return new Date(raw.replace(' ', 'T') + 'Z').toISOString();
  return raw;
};
const LEAGUES = ['tur.1','tur.2','cze.1','cze.2','bel.1','ned.1','ned.2','por.1','fra.1','fra.2','ger.1','ger.2','ita.1','ita.2','esp.1','esp.2','eng.1','eng.2','eng.3','aut.1','den.1','gre.1','nor.1','pol.1','rou.1','sco.1','srb.1','swe.1','sui.1','irn.1'];
const timeDebug = (event) => {
  const raw = event.timeRaw !== undefined ? event.timeRaw : event.t;
  const value = String(raw == null ? '' : raw).trim();
  const numeric = typeof raw === 'number' || /^\d{10,13}$/.test(value);
  const format = event.timeRawFormat || (numeric ? (value.length > 10 || (typeof raw === 'number' && raw > 1e12) ? 'Unix milliseconds' : 'Unix seconds') : 'Date/time string');
  let zone = numeric ? 'UTC epoch (timezone-independent)' : 'Timezone not specified';
  if (!numeric && /Z$/i.test(value)) zone = 'UTC (Z)';
  else if (!numeric) { const offset = value.match(/([+-])(\d{2}):?(\d{2})$/); if (offset) zone = 'Explicit UTC offset ' + offset[1] + offset[2] + ':' + offset[3]; }
  const parsed = Date.parse(event.t), date = Number.isFinite(parsed) ? new Date(parsed) : null;
  return { raw: raw == null ? null : raw, format, zone, normalizedUtc: date ? date.toISOString() : null, tehran: date ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(date) : null, parseNote: !numeric && zone === 'Timezone not specified' ? 'Source value has no timezone/offset; parser interpretation must be verified.' : '' };
};
const espnEv = (e) => {
  const comp = e.competitions[0], c = comp.competitors, H = c.find((x) => x.homeAway == 'home'), A = c.find((x) => x.homeAway == 'away'), S = e.status;
  const nm0 = S.type.name || '', bad = /POSTPON|CANCEL|ABANDON|FORFEIT/i.test(nm0) || (S.type.state == 'post' && S.type.completed === false), ext = !bad && (S.period > 2 || /AET|PEN|EXTRA/i.test(nm0));
  const lineValue = (team, index) => {
    const row = (team.linescores || [])[index];
    const value = row && Number(row.value ?? row.displayValue);
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const reg = (x) => [lineValue(x, 0), lineValue(x, 1)].every(Number.isFinite)
    ? lineValue(x, 0) + lineValue(x, 1) : null;
  const use = ext && reg(H) != null && reg(A) != null;
  const periodGoals = {};
  [['1H', 0], ['2H', 1]].forEach(([key, index]) => {
    const h = lineValue(H, index), a = lineValue(A, index);
    if (h != null && a != null) periodGoals[key] = { H: h, A: a, T: h + a };
  });
  const goals = (comp.details || []).filter((d) => d.scoringPlay).map((d) => ({ m: (d.clock && d.clock.displayValue) || '', n: (d.athletesInvolved && d.athletesInvolved[0] && d.athletesInvolved[0].displayName) || '', f: d.ownGoal ? 'OG' : d.penaltyKick ? 'P' : '' }));
  const league = (e.leagues && e.leagues[0]) || {}; const country = league.country || {}; const seasonSlug = e.season && e.season.slug || ''; const leagueName = seasonSlug.replace(/^\d{4}-\d{2}-/, '').replace(/-/g, ' ').replace(/\b\w/g, x => x.toUpperCase()) || league.name || comp.name || ''; const stageName = /league phase|final stage|playoff|round|group|quarter|semi|final/i.test(league.name || '') ? league.name : ''; 
  const clockMinute = parseInt(S.displayClock, 10) || 0, periodNumber = Number(S.period) || 0;
  const absoluteMinute = periodNumber >= 3 ? 90 + clockMinute : periodNumber === 2 && clockMinute < 45 ? 45 + clockMinute : clockMinute;
  return { espnId: String(e.id || ''), espnLeague: e._espnLeague || (league.slug || ''), home: H.team.displayName, away: A.team.displayName, homeLogo: H.team.logo || (H.team.logos && H.team.logos[0] && H.team.logos[0].href) || '', awayLogo: A.team.logo || (A.team.logos && A.team.logos[0] && A.team.logos[0].href) || '', leagueLogo: (league.logos && league.logos[0] && league.logos[0].href) || '', country: country.name || league.countryName || '', countryCode: country.abbreviation || country.code || '', lg: leagueName, tournament: comp.notes && comp.notes[0] && comp.notes[0].headline || '', round: stageName, t: e.date, timeRaw: e.date, timeRawFormat: 'ISO/date string', st: bad ? 'pre' : S.type.state, h: use ? reg(H) : +H.score || 0, a: use ? reg(A) : +A.score || 0, clk: bad ? nm0.replace('STATUS_', '') : S.type.shortDetail, statusDetail: S.type.detail || S.type.shortDetail || nm0, period: Number(S.period) || 0, pp: bad ? 1 : 0, min: absoluteMinute, periodGoals, over: ext ? 1 : 0, aet: ext && S.type.state == 'post' ? 1 : 0, w: H.winner ? 1 : A.winner ? 2 : 0, goals };
};
module.exports = async (q, s) => {
  // Keep a useful recent-results window as well as upcoming fixtures.
  const days = Array.from({ length: 11 }, (_, i) => new Date(Date.now() + (i - 7) * 864e5));
  const nearDays = days.slice(7);
  const B = 'https://site.api.espn.com/apis/site/v2/sports/soccer/';
  const src = {
    ...footballSources(),
    espn: async () => {
      const todayKey = iso(new Date()).replace(/-/g, '');
      // ESPN soccer scoreboard accepts a single date reliably. The previous multi-day
      // range caused league-specific requests to fail silently, leaving espnLeague empty.
      // Keep the all-leagues daily window for coverage, and fetch today's league feeds
      // separately so each live event carries the exact ESPN league slug for summaries.
      const jobs = [...days.map((d) => get(B + 'all/scoreboard?limit=1000&dates=' + iso(d).replace(/-/g, ''))), ...LEAGUES.map((l) => get(B + l + '/scoreboard?limit=300&dates=' + todayKey).then((j) => ({ ...j, _lg: (j.leagues && j.leagues[0] && j.leagues[0].name) || '', _code: l.slice(0, 3), _espnLeague: l })).catch(() => null))];
      const out = new Map();
      const countryByCode = { tur: ['Türkiye','TR'], cze: ['Czechia','CZ'], bel: ['Belgium','BE'], ned: ['Netherlands','NL'], por: ['Portugal','PT'], fra: ['France','FR'], ger: ['Germany','DE'], ita: ['Italy','IT'], esp: ['Spain','ES'], eng: ['England','GB'], aut: ['Austria','AT'], den: ['Denmark','DK'], gre: ['Greece','GR'], nor: ['Norway','NO'], pol: ['Poland','PL'], rou: ['Romania','RO'], sco: ['Scotland','GB'], srb: ['Serbia','RS'], swe: ['Sweden','SE'], sui: ['Switzerland','CH'], irn: ['Iran','IR'] };
      const countryByLeague = { 'english premier league': ['England','GB'], 'laliga': ['Spain','ES'], 'spanish la liga': ['Spain','ES'], 'german bundesliga': ['Germany','DE'], 'italian serie a': ['Italy','IT'], 'french ligue 1': ['France','FR'], 'turkish super lig': ['Türkiye','TR'], 'belgian pro league': ['Belgium','BE'], 'dutch eredivisie': ['Netherlands','NL'], 'portuguese primeira liga': ['Portugal','PT'], 'czech first league': ['Czechia','CZ'], 'scottish premiership': ['Scotland','GB'], 'uefa champions league': ['Europe','EU'], 'uefa europa league': ['Europe','EU'], 'uefa conference league': ['Europe','EU'] };
      (await Promise.allSettled(jobs)).forEach((r) => { if (r.status == 'fulfilled' && r.value) (r.value.events || []).forEach((e) => { try { e._espnLeague = r.value._espnLeague || (e.leagues && e.leagues[0] && e.leagues[0].slug) || ''; const v = espnEv(e); v.espnLeague = e._espnLeague; v.lg = r.value._lg || v.lg || ''; const cm = countryByCode[r.value._code] || countryByLeague[String(v.lg || '').toLowerCase()]; if (cm && !v.country) { v.country = cm[0]; v.countryCode = cm[1]; } const key = v.espnId ? 'espn:' + v.espnId : v.home + '|' + v.away + '|' + v.t;
      const previous = out.get(key);
      // A generic all-leagues scoreboard row can omit the league slug. Never let it
      // overwrite the same event's richer league-specific row, regardless of request order.
      if (!previous || (!previous.espnLeague && v.espnLeague) || (!previous.lg && v.lg)) out.set(key, v); } catch (x) {} }); });
      if (!out.size) throw new Error('بدون نتیجه');
      return [...out.values()];
    },
    sofa: async () => { // endpoint غیررسمی؛ تلاش روی دامنه‌های رسمی www و api
      const H = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36', Accept: 'application/json, text/plain, */*', Referer: 'https://www.sofascore.com/', Origin: 'https://www.sofascore.com' };
      const js = await Promise.all(nearDays.map(async (d) => {
        let last;
        for (const host of ['https://www.sofascore.com', 'https://api.sofascore.com']) {
          try { return await get(host + '/api/v1/sport/football/scheduled-events/' + iso(d), H); }
          catch (e) { last = e; }
        }
        throw last || new Error('Sofascore unavailable');
      }));
      return js.flatMap((j) => (j.events || []).map((e) => {
        const T = e.status.type, cp = e.time && e.time.currentPeriodStartTimestamp, hs = e.homeScore || {}, as = e.awayScore || {}, nt = hs.normaltime != null;
        return { home: e.homeTeam.name, away: e.awayTeam.name, t: new Date(e.startTimestamp * 1000).toISOString(), timeRaw: e.startTimestamp, timeRawFormat: 'Unix seconds', st: T == 'finished' ? 'post' : T == 'inprogress' ? 'in' : 'pre', h: (nt ? hs.normaltime : hs.current) || 0, a: (nt ? as.normaltime : as.current) || 0, clk: e.status.description || '', min: T == 'inprogress' && cp ? Math.floor((Date.now() / 1000 - cp) / 60) + (e.status.code == 7 ? 45 : 0) : 0, over: nt ? 1 : 0, aet: nt && T == 'finished' ? 1 : 0, w: e.winnerCode == 1 ? 1 : e.winnerCode == 2 ? 2 : 0, lg: (e.tournament && e.tournament.name) || '', homeLogo: e.homeTeam.id ? 'https://www.sofascore.com/api/v1/team/' + e.homeTeam.id + '/image' : '', awayLogo: e.awayTeam.id ? 'https://www.sofascore.com/api/v1/team/' + e.awayTeam.id + '/image' : '', leagueLogo: e.tournament && e.tournament.uniqueTournament && e.tournament.uniqueTournament.id ? 'https://www.sofascore.com/api/v1/unique-tournament/' + e.tournament.uniqueTournament.id + '/image' : '', country: e.tournament && e.tournament.category && e.tournament.category.name || '', countryCode: e.tournament && e.tournament.category && e.tournament.category.alpha2 || '', tournament: e.tournament && e.tournament.uniqueTournament && e.tournament.uniqueTournament.name || (e.tournament && e.tournament.name) || '', round: e.roundInfo && (e.roundInfo.name || (e.roundInfo.round ? 'Round ' + e.roundInfo.round : '')) || '' };
      }));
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
        return { home, away, t, timeRaw: t, timeRawFormat: (typeof t === 'number' || /^\d{10,13}$/.test(String(t))) ? (Number(t) > 1e12 ? 'Unix milliseconds' : 'Unix seconds') : 'Date/time string', st: /finished|ended|full.?time|^ft$|^aet$|^pen$/.test(status) ? 'post' : /live|inprogress|in.progress|^1h$|^2h$|^ht$/.test(status) ? 'in' : 'pre', h: hs == null ? 0 : +hs, a: as == null ? 0 : +as, clk: m.status_text || statusValue || '', min: +(m.live_minute || m.minute || 0), over: /aet|extra.?time|pen/.test(status) ? 1 : 0, aet: /aet|pen/.test(status) ? 1 : 0, w: m.winner === 'home' || m.home_winner ? 1 : m.winner === 'away' || m.away_winner ? 2 : /finished|ended|full.?time|^ft$|^aet$|^pen$/.test(status) && hs != null && as != null && +hs !== +as ? (+hs > +as ? 1 : 2) : 0, lg: teamName(m.competition) || m.competition_name || '', homeLogo: (m.home && typeof m.home === 'object' && (m.home.logo || m.home.badge || m.home.image)) || (m.homeTeam && (m.homeTeam.logo || m.homeTeam.badge || m.homeTeam.image)) || m.home_logo || '', awayLogo: (m.away && typeof m.away === 'object' && (m.away.logo || m.away.badge || m.away.image)) || (m.awayTeam && (m.awayTeam.logo || m.awayTeam.badge || m.awayTeam.image)) || m.away_logo || '', leagueLogo: m.competition_logo || (m.competition && typeof m.competition === 'object' && (m.competition.logo || m.competition.image)) || '', country: m.country_name || (m.country && (typeof m.country === 'string' ? m.country : m.country.name)) || '', countryCode: m.country_code || (m.country && m.country.code) || '', tournament: teamName(m.tournament) || m.tournament_name || teamName(m.competition) || m.competition_name || '', round: m.round || m.stage || '', url: m.url || '' };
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
  const gated = { fiveDollar: 'FIVE_DOLLAR_FOOTBALL_KEY', sportmonks: 'SPORTMONKS_API_TOKEN', allSportsApi: 'ALLSPORTSAPI_KEY', openligadb: 'OPENLIGADB_ENABLED', soccerdata: 'SOCCER_DATA_ENABLED', forebet: 'FOREBET_ENABLED', sofa: 'SOFASCORE_ENABLED' };
  const names = Object.keys(src).filter((n) => !gated[n] || (n === 'openligadb' || n === 'soccerdata' || n === 'forebet' || n === 'sofa' ? process.env[gated[n]] === 'true' : !!process.env[gated[n]]));
  const res = await Promise.allSettled(names.map((n) => src[n]()));
  const events = [], sources = [];
  res.forEach((r, i) => {
    const ok = r.status == 'fulfilled';
    sources.push({ n: names[i], ok, c: ok ? r.value.length : 0, e: ok ? '' : String(r.reason.message) });
    if (ok) r.value.forEach((e) => { const normalized = { ...e, t: normalizeTimestamp(e.t) }; events.push({ ...normalized, s: names[i], p: i, timeDebug: timeDebug(normalized) }); });
  });
  // Non-soccer providers are exposed as separate status entries; they are not merged into the football score feed.
  const today = iso(new Date());
  const diagnostics = await Promise.allSettled([
    cached('betslip:provider-status:balldontlie:' + today, 180, () => nbaGames({ from: today, to: today })),
    cached('betslip:provider-status:college-football:' + new Date().getUTCFullYear(), 900, () => collegeFootballGames({ year: new Date().getUTCFullYear() })),
    cached('betslip:provider-status:oddspapi:sports', 600, () => oddsPapi('sports'))
  ]);
  const diagnosticRows = diagnostics.map((result, index) => {
    const names = ['balldontlie', 'collegefootballdata', 'oddspapi'];
    const sports = ['basketball', 'american-football', 'odds'];
    if (result.status !== 'fulfilled') return { n: names[index], ok: false, c: 0, football: index === 2 ? null : false, sport: sports[index], e: String(result.reason && result.reason.message || 'Provider unavailable') };
    const value = result.value;
    if (index === 2) {
      const list = Array.isArray(value) ? value : (value && (value.data || value.sports || value.result || value.items)) || [];
      const rows = Array.isArray(list) ? list : Object.values(list || {});
      const soccer = rows.find((item) => { const label = JSON.stringify(item || {}).toLowerCase(); return /soccer|association football/.test(label) || (/\bfootball\b/.test(label) && !/american football|college football|nfl/.test(label)); });
      return { n: names[index], ok: true, c: rows.length, football: !!soccer, sport: sports[index], unit: 'ورزش', e: '' };
    }
    return { n: names[index], ok: true, c: Array.isArray(value) ? value.length : 0, football: false, sport: sports[index], unit: index === 0 ? 'NBA' : 'NCAA', e: '' };
  });
  sources.push(...diagnosticRows);
  if (q.query && q.query.q) { // تشخیص: /api/live?q=pendik
    const k = String(q.query.q).toLowerCase();
    return s.json({ sources, found: events.filter((e) => (e.home + ' ' + e.away).toLowerCase().includes(k)).map(({ goals, ...e }) => e) });
  }
  s.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  s.json({ events, sources, at: Date.now() });
};