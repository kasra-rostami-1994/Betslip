// Server-side adapters for optional sports data providers.
// Secrets are read only from Vercel/local environment variables; never return them to clients.
const { kv, user } = require('./_lib');

const iso = (date) => date.toISOString().slice(0, 10);
const now = new Date();
const day = iso(now);
const addDays = (n) => iso(new Date(Date.now() + n * 864e5));
const timeout = (ms = 9000) => AbortSignal.timeout(ms);

async function json(url, headers = {}, ms = 9000) {
  const response = await fetch(url, { headers, signal: timeout(ms) });
  let body;
  try { body = await response.json(); } catch (_) { throw new Error('Invalid JSON response'); }
  if (!response.ok) {
    const error = new Error('Provider HTTP ' + response.status);
    error.status = response.status;
    throw error;
  }
  return body;
}
function url(base, params) {
  const value = new URL(base);
  Object.entries(params || {}).forEach(([key, item]) => {
    if (item !== undefined && item !== null && item !== '') value.searchParams.set(key, String(item));
  });
  return value.toString();
}
function parseScore(value) {
  if (typeof value === 'string') {
    const match = value.match(/(\d+)\s*[-:]\s*(\d+)/);
    return match ? [+match[1], +match[2]] : [0, 0];
  }
  return [0, 0];
}
function statusFromText(value, finished = false) {
  const status = String(value || '').toLowerCase();
  if (finished || /finished|full.?time|ended|final|complete|after.?match|^ft$|^aet$|^pen$/.test(status)) return 'post';
  if (/live|in.?play|in.?progress|1st half|2nd half|half.?time|quarter|period|overtime/.test(status)) return 'in';
  return 'pre';
}
function normalizeFootball(row, provider) {
  const home = row.home || row.home_team || row.teams?.home?.name || row.event_home_team || '';
  const away = row.away || row.away_team || row.teams?.away?.name || row.event_away_team || '';
  const kickoff = row.t || row.kickoff_utc || row.starting_at || row.event_date && row.event_time && (row.event_date + 'T' + row.event_time + ':00Z') || row.date || '';
  if (!home || !away || !kickoff) return null;
  const score = row.goals || row.score || {};
  const parsed = parseScore(row.event_final_result || row.event_ft_result || '');
  const h = row.h ?? score.home ?? row.home_score ?? row.event_home_team_score ?? parsed[0] ?? 0;
  const a = row.a ?? score.away ?? row.away_score ?? row.event_away_team_score ?? parsed[1] ?? 0;
  const state = row.status || row.event_status || row.state?.name || row.statusName || '';
  const finished = row.status === 'finished' || row.event_live === '0' && /finished|full.?time|ended/i.test(String(state));
  return {
    home, away, t: kickoff, st: statusFromText(state, finished),
    h: Number(h) || 0, a: Number(a) || 0,
    clk: row.status_code || row.statusName || row.event_status || '',
    min: Number(row.minute || row.elapsed || 0) || 0,
    over: /aet|extra.?time|penalty/i.test(String(state)) ? 1 : 0,
    aet: /aet|penalty/i.test(String(state)) && finished ? 1 : 0,
    w: Number(h) > Number(a) ? 1 : Number(a) > Number(h) ? 2 : 0,
    lg: row.league?.name || row.league_name || row.tournamentName || row.leagueName || '',
    tournament: row.league?.name || row.league_name || row.tournamentName || '',
    country: row.country_name || row.categoryName || '',
    homeLogo: row.teams?.home?.logo || row.home_team_logo || row.homeLogo || '',
    awayLogo: row.teams?.away?.logo || row.away_team_logo || row.awayLogo || '',
    providerId: row.id || row.fixtureId || row.event_key || null,
    provider
  };
}

const footballSources = () => ({
  fiveDollar: async () => {
    const key = process.env.FIVE_DOLLAR_FOOTBALL_KEY;
    if (!key) throw new Error('Missing FIVE_DOLLAR_FOOTBALL_KEY');
    const headers = { Authorization: 'Bearer ' + key, Accept: 'application/json' };
    const [live, today] = await Promise.all([
      json('https://api.5dollarfootballapi.com/v1/fixtures?status=live', headers),
      json('https://api.5dollarfootballapi.com/v1/fixtures', headers)
    ]);
    const rows = [...(live.data || []), ...(today.data || [])];
    const seen = new Set();
    return rows.map((item) => {
      const goals = item.goals || {};
      const row = {
        home: item.teams?.home?.name, away: item.teams?.away?.name,
        t: item.kickoff_utc, status: item.status, status_code: item.status_code,
        goals, id: item.id, league: item.league,
        minute: item.minute, homeLogo: item.teams?.home?.logo, awayLogo: item.teams?.away?.logo
      };
      return normalizeFootball(row, 'fiveDollar');
    }).filter((item) => {
      if (!item) return false;
      const id = item.providerId || [item.home, item.away, item.t].join('|');
      if (seen.has(id)) return false;
      seen.add(id); return true;
    });
  },
  sportmonks: async () => {
    const key = process.env.SPORTMONKS_API_TOKEN;
    if (!key) throw new Error('Missing SPORTMONKS_API_TOKEN');
    const headers = { Authorization: key, Accept: 'application/json' };
    const [live, today, tomorrow] = await Promise.all([
      json('https://api.sportmonks.com/v3/football/livescores?include=participants;scores;state', headers),
      json('https://api.sportmonks.com/v3/football/fixtures/date/' + day + '?include=participants;scores;state', headers),
      json('https://api.sportmonks.com/v3/football/fixtures/date/' + addDays(1) + '?include=participants;scores;state', headers)
    ]);
    const rows = [...(live.data || []), ...(today.data || []), ...(tomorrow.data || [])];
    const seen = new Set();
    return rows.map((fixture) => {
      const participants = fixture.participants || [];
      const home = participants.find((p) => p.meta?.location === 'home') || {};
      const away = participants.find((p) => p.meta?.location === 'away') || {};
      const scores = fixture.scores || [];
      const current = scores.find((x) => /current|2nd.?half|1st.?half|full.?time/i.test(String(x.description || ''))) || scores[scores.length - 1];
      const state = fixture.state?.name || fixture.state?.short_name || '';
      const scoreHome = current?.score?.participant === 'home' ? current.score.goals : scores.find((x) => x.score?.participant === 'home')?.score?.goals;
      const scoreAway = current?.score?.participant === 'away' ? current.score.goals : scores.find((x) => x.score?.participant === 'away')?.score?.goals;
      return normalizeFootball({
        home: home.name || fixture.name?.split(' vs ')[0],
        away: away.name || fixture.name?.split(' vs ')[1],
        t: fixture.starting_at, status: state, h: scoreHome, a: scoreAway,
        id: fixture.id, league_name: fixture.league?.name
      }, 'sportmonks');
    }).filter((item) => {
      if (!item) return false;
      const id = item.providerId || [item.home, item.away, item.t].join('|');
      if (seen.has(id)) return false;
      seen.add(id); return true;
    });
  },
  allSportsApi: async () => {
    const key = process.env.ALLSPORTSAPI_KEY;
    if (!key) throw new Error('Missing ALLSPORTSAPI_KEY');
    const base = 'https://apiv2.allsportsapi.com/football/';
    const [live, fixtures] = await Promise.all([
      json(url(base, { met: 'Livescore', APIkey: key, timezone: 'UTC' })),
      json(url(base, { met: 'Fixtures', APIkey: key, from: day, to: addDays(1), timezone: 'UTC' }))
    ]);
    const rows = [...(live.result || []), ...(fixtures.result || [])];
    const seen = new Set();
    return rows.map((item) => normalizeFootball({
      event_home_team: item.event_home_team, event_away_team: item.event_away_team,
      event_date: item.event_date, event_time: item.event_time,
      event_status: item.event_status, event_live: item.event_live,
      event_final_result: item.event_final_result, event_ft_result: item.event_ft_result,
      event_home_team_score: item.event_home_team_score, event_away_team_score: item.event_away_team_score,
      id: item.event_key, league_name: item.league_name,
      country_name: item.country_name, home_team_logo: item.home_team_logo,
      away_team_logo: item.away_team_logo
    }, 'allSportsApi')).filter((item) => {
      if (!item) return false;
      const id = item.providerId || [item.home, item.away, item.t].join('|');
      if (seen.has(id)) return false;
      seen.add(id); return true;
    });
  }
});

async function nbaGames(query = {}) {
  const key = process.env.BALLDONTLIE_API_KEY;
  if (!key) throw new Error('Missing BALLDONTLIE_API_KEY');
  const from = query.from || day;
  const to = query.to || from;
  const payload = await json(url('https://api.balldontlie.io/v1/games', {
    start_date: from, end_date: to, per_page: 100
  }), { Authorization: key, Accept: 'application/json' });
  return (payload.data || []).map((game) => {
    const status = String(game.status || '');
    const home = game.home_team || {}, away = game.visitor_team || {};
    const h = Number(game.home_team_score) || 0, a = Number(game.visitor_team_score) || 0;
    return {
      sport: 'basketball', league: 'NBA', provider: 'balldontlie', providerId: game.id,
      home: home.full_name || home.name, away: away.full_name || away.name,
      t: game.datetime || game.date, st: statusFromText(status, /^final$/i.test(status)),
      h, a, clk: game.time || status, period: game.period || 0,
      homeId: home.id, awayId: away.id, season: game.season
    };
  }).filter((game) => game.home && game.away && game.t);
}

async function collegeFootballGames(query = {}) {
  const key = process.env.COLLEGE_FOOTBALL_DATA_KEY;
  if (!key) throw new Error('Missing COLLEGE_FOOTBALL_DATA_KEY');
  const year = Number(query.year) || new Date().getUTCFullYear();
  const params = { year, seasonType: query.seasonType || 'regular' };
  if (query.week) params.week = Number(query.week);
  if (query.team) params.team = String(query.team).slice(0, 80);
  const payload = await json(url('https://api.collegefootballdata.com/games', params), {
    Authorization: 'Bearer ' + key, Accept: 'application/json'
  });
  return (Array.isArray(payload) ? payload : []).map((game) => {
    const status = String(game.status || '');
    const h = Number(game.home_points) || 0, a = Number(game.away_points) || 0;
    return {
      sport: 'american-football', league: 'NCAA Football', provider: 'collegefootballdata',
      providerId: game.id, home: game.home_team, away: game.away_team,
      t: game.start_date, st: statusFromText(status, game.completed === true),
      h, a, clk: status, season: game.season, week: game.week,
      homeId: game.home_id, awayId: game.away_id
    };
  }).filter((game) => game.home && game.away && game.t);
}

async function oddsPapi(action, query = {}) {
  const key = process.env.ODDSPAPI_API_KEY;
  if (!key) throw new Error('Missing ODDSPAPI_API_KEY');
  const base = 'https://api.oddspapi.io/v4/';
  if (action === 'sports') return json(url(base + 'sports', { apiKey: key }));
  if (action === 'fixtures') {
    const sportId = Number(query.sportId || 10);
    const from = query.from || new Date().toISOString();
    const to = query.to || new Date(Date.now() + 864e5).toISOString();
    if (Date.parse(to) - Date.parse(from) > 48 * 3600e3) throw new Error('OddsPapi fixture windows must be under 48 hours');
    return json(url(base + 'fixtures', { apiKey: key, sportId, from, to, hasOdds: query.hasOdds || 'true' }));
  }
  if (action === 'odds') {
    if (!query.fixtureId) throw new Error('fixtureId is required');
    return json(url(base + 'odds', { apiKey: key, fixtureId: query.fixtureId, bookmakers: query.bookmakers, language: 'en', verbosity: 2 }));
  }
  throw new Error('Unsupported OddsPapi action');
}

async function cached(key, ttl, callback) {
  try {
    const value = await kv(['GET', key]);
    if (value) return JSON.parse(value);
  } catch (_) {}
  const value = await callback();
  try { await kv(['SET', key, JSON.stringify(value), 'EX', String(ttl)]); } catch (_) {}
  return value;
}

module.exports = { footballSources, nbaGames, collegeFootballGames, oddsPapi, cached, user };
