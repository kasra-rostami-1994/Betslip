// ESPN match statistics adapter. ESPN's public site API is undocumented; treat absent fields as unavailable.
const { kv } = require('./_lib');

const ALIASES = {
  corners: ['wonCorners', 'corners', 'cornerKicks', 'totalCorners'],
  shots: ['totalShots', 'shots', 'shotsTotal'],
  shotsOnTarget: ['shotsOnTarget', 'shotsOnGoal', 'onTarget'],
  shotsOffTarget: ['shotsOffTarget', 'offTarget'],
  blockedShots: ['blockedShots', 'shotsBlocked'],
  offsides: ['offsides', 'offside'],
  fouls: ['foulsCommitted', 'fouls', 'totalFouls'],
  saves: ['saves', 'goalkeeperSaves'],
  possession: ['possessionPct', 'possession', 'possessionPercentage'],
  passes: ['totalPasses', 'passes', 'passesAttempted'],
  tackles: ['totalTackles', 'tackles'],
  interceptions: ['interceptions', 'totalInterceptions'],
  yellowCards: ['yellowCards', 'yellow_card'],
  redCards: ['redCards', 'red_card'],
  cards: ['totalCards', 'cards'],
  bookingPoints: ['bookingPoints', 'bookingPointsTotal'],
  throwIns: ['throwIns', 'throwInsTotal']
};

function numeric(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const raw = String(value == null ? '' : value).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return raw ? Number(raw[0]) : null;
}
function teamStats(team) {
  const result = {};
  const rows = Array.isArray(team.statistics) ? team.statistics : [];
  rows.forEach((row) => {
    const key = String(row.name || row.abbreviation || row.label || '').replace(/[^a-z]/gi, '').toLowerCase();
    const value = numeric(row.displayValue ?? row.value);
    if (value == null) return;
    result[key] = value;
  });
  return result;
}
function findValue(source, aliases) {
  for (const alias of aliases) {
    const key = alias.replace(/[^a-z]/gi, '').toLowerCase();
    if (Number.isFinite(source[key])) return source[key];
  }
  return null;
}
module.exports = async (req, res) => {
  const event = String(req.query && req.query.event || '');
  const league = String(req.query && req.query.league || 'all');
  if (!/^\d{4,20}$/.test(event) || !/^[a-z0-9.-]{1,30}$/i.test(league)) {
    return res.status(400).json({ error: 'Invalid ESPN event or league identifier' });
  }
  const cacheKey = 'betslip:espn:stats:v2:' + league + ':' + event;
  const snapshotKey = 'betslip:espn:stats:ht:v1:' + league + ':' + event;
  let cachedResult = null;
  try {
    const cached = await kv(['GET', cacheKey]);
    if (cached) cachedResult = JSON.parse(cached);
    // Live fixtures must be refreshed so a halftime boundary cannot be hidden by a short cache hit.
    if (cachedResult && (!cachedResult.periodStatus || cachedResult.periodStatus.state !== 'in')) {
      return res.status(200).json(cachedResult);
    }
  } catch (_) {}
  try {
    const url = 'https://site.api.espn.com/apis/site/v2/sports/soccer/' + encodeURIComponent(league) + '/summary?event=' + encodeURIComponent(event);
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(9000)
    });
    if (!response.ok) throw new Error('ESPN HTTP ' + response.status);
    const payload = await response.json();
    const teams = payload.boxscore && payload.boxscore.teams || [];
    const home = teams.find((team) => team.homeAway === 'home');
    const away = teams.find((team) => team.homeAway === 'away');
    if (!home || !away) {
      const empty = { provider: 'espn', event, available: false, reason: 'ESPN summary has no team boxscore statistics', stats: {} };
      try { await kv(['SET', cacheKey, JSON.stringify(empty), 'EX', '12']); } catch (_) {}
      return res.status(200).json(empty);
    }
    const H = teamStats(home), A = teamStats(away), stats = { '90': {} };
    Object.entries(ALIASES).forEach(([metric, aliases]) => {
      const h = findValue(H, aliases), a = findValue(A, aliases);
      if (h == null && a == null) return;
      const node = {};
      if (h != null) node.H = h;
      if (a != null) node.A = a;
      if (h != null && a != null && metric !== 'possession') node.T = h + a;
      stats['90'][metric] = node;
    });
    // Sportsbet supports both card counts (yellow=1, red=2) and booking points
    // (yellow=10, red=20). Derive both from ESPN's per-team yellow/red card counts.
    const yellow = stats['90'].yellowCards, red = stats['90'].redCards;
    if (yellow || red) {
      const counts = {}, points = {};
      ['H', 'A'].forEach((side) => {
        const y = yellow && yellow[side], r = red && red[side];
        if (Number.isFinite(y) && Number.isFinite(r)) {
          counts[side] = y + 2 * r;
          points[side] = y * 10 + r * 20;
        }
      });
      if (Number.isFinite(counts.H) && Number.isFinite(counts.A)) counts.T = counts.H + counts.A;
      if (Number.isFinite(points.H) && Number.isFinite(points.A)) points.T = points.H + points.A;
      if (Object.keys(counts).length) stats['90'].cards = counts;
      if (Object.keys(points).length) stats['90'].bookingPoints = points;
    }

    const competition = payload.header && Array.isArray(payload.header.competitions)
      ? payload.header.competitions.find((item) => String(item.id || '') === event) || payload.header.competitions[0]
      : null;
    const status = competition && competition.status || {};
    const statusType = status.type || {};
    const period = Number(status.period || 0);
    const clock = String(status.displayClock || '');
    const detail = [statusType.detail, statusType.shortDetail, statusType.name].filter(Boolean).join(' ');
    const state = String(statusType.state || '');
    const atHalfTime = state !== 'pre' && period === 1 && /half[ -]?time|halftime|\bHT\b/i.test(detail);
    // During the first half, ESPN's live boxscore is already the current 1H total.
    // Do not wait for the halftime snapshot to make first-half markets evaluable.
    if (period === 1 && state === 'in' && !atHalfTime && Object.keys(stats['90']).length) {
      stats['1H'] = stats['90'];
    }

    const headerTeams = competition && Array.isArray(competition.competitors) ? competition.competitors : [];
    const headerHome = headerTeams.find((team) => team.homeAway === 'home');
    const headerAway = headerTeams.find((team) => team.homeAway === 'away');
    const lineValue = (team, index) => {
      const row = team && Array.isArray(team.linescores) ? team.linescores[index] : null;
      const value = numeric(row && (row.displayValue ?? row.value));
      return value == null || value < 0 ? null : value;
    };
    const periodGoals = {};
    [[ '1H', 0 ], [ '2H', 1 ]].forEach(([key, index]) => {
      const h = lineValue(headerHome, index), a = lineValue(headerAway, index);
      if (h != null && a != null) periodGoals[key] = { H: h, A: a, T: h + a };
    });

    let halfSnapshot = null;
    try {
      const saved = await kv(['GET', snapshotKey]);
      if (saved) halfSnapshot = typeof saved === 'string' ? JSON.parse(saved) : saved;
    } catch (_) {}
    if (atHalfTime && !halfSnapshot && Object.keys(stats['90']).length > 0) {
      const snapshot = { stats: stats['90'], capturedAt: Date.now(), period, clock, detail };
      try {
        const stored = await kv(['SET', snapshotKey, JSON.stringify(snapshot), 'EX', '259200', 'NX']);
        if (stored === 'OK') halfSnapshot = snapshot;
        else {
          const saved = await kv(['GET', snapshotKey]);
          if (saved) halfSnapshot = typeof saved === 'string' ? JSON.parse(saved) : saved;
        }
      } catch (_) { halfSnapshot = null; }
    }
    if (halfSnapshot && halfSnapshot.stats) {
      stats['1H'] = halfSnapshot.stats;
      const secondHalf = {};
      Object.keys(ALIASES).forEach((metric) => {
        if (metric === 'possession') return; // Percentages are not additive; a full-match percentage cannot be differenced.
        const current = stats['90'][metric] || {}, first = halfSnapshot.stats[metric] || {}, node = {};
        ['H', 'A'].forEach((side) => {
          if (Number.isFinite(current[side]) && Number.isFinite(first[side]) && current[side] >= first[side]) {
            node[side] = current[side] - first[side];
          }
        });
        if (Number.isFinite(node.H) && Number.isFinite(node.A)) node.T = node.H + node.A;
        if (Object.keys(node).length) secondHalf[metric] = node;
      });
      stats['2H'] = secondHalf;
    }

    const result = {
      provider: 'espn', event,
      available: Object.keys(stats['90']).length > 0 || Object.keys(periodGoals).length > 0,
      stats, periodGoals, periodSnapshotAt: halfSnapshot && halfSnapshot.capturedAt || null,
      periodStatus: { period, clock, detail, state, halfTimeCaptured: !!halfSnapshot },
      updatedAt: Date.now(),
      missing: Object.keys(ALIASES).filter((metric) => !stats['90'][metric])
    };
    try { await kv(['SET', cacheKey, JSON.stringify(result), 'EX', '15']); } catch (_) {}
    return res.status(200).json(result);
  } catch (error) {
    if (cachedResult) return res.status(200).json({ ...cachedResult, stale: true, refreshError: String(error.message || 'ESPN statistics unavailable') });
    return res.status(502).json({ provider: 'espn', event, available: false, error: String(error.message || 'ESPN statistics unavailable'), stats: {} });
  }
};
