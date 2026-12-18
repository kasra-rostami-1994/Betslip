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
  bookingPoints: ['bookingPoints', 'bookingPts', 'disciplinaryPoints'],
  throwIns: ['throwIns', 'throwInsWon', 'totalThrowIns']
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
function competitionOf(payload) {
  const rows = payload && payload.header && payload.header.competitions;
  return Array.isArray(rows) ? rows[0] || null : null;
}
function scorePair(competition) {
  const rows = competition && competition.competitors || [];
  const home = rows.find((team) => team.homeAway === 'home');
  const away = rows.find((team) => team.homeAway === 'away');
  const h = home && numeric(home.score), a = away && numeric(away.score);
  return h == null || a == null ? null : { H: h, A: a };
}
function statusText(competition) {
  const status = competition && competition.status || {}, type = status.type || {};
  return [type.name, type.description, type.detail, type.shortDetail, status.displayClock, status.displayValue]
    .filter(Boolean).join(' ').toLowerCase();
}
function isHalftime(competition) {
  return /half[\s-]?time|halftime/.test(statusText(competition));
}
function isSecondHalf(competition) {
  const status = competition && competition.status || {};
  return Number(status.period) >= 2 || /second half|2nd half/.test(statusText(competition));
}
function buildPeriodStats(current, snapshot, currentScore) {
  const result = {};
  Object.keys(ALIASES).filter((metric) => metric !== 'possession').forEach((metric) => {
    const now = current[metric], before = snapshot.stats && snapshot.stats[metric];
    if (!now || !before || now.H == null || now.A == null || before.H == null || before.A == null) return;
    const h = now.H - before.H, a = now.A - before.A;
    // Negative deltas indicate a provider correction or mismatched snapshot; never publish them.
    if (h < 0 || a < 0) return;
    result[metric] = { H: h, A: a, T: h + a };
  });
  if (currentScore && snapshot.score) {
    const h = currentScore.H - snapshot.score.H, a = currentScore.A - snapshot.score.A;
    if (h >= 0 && a >= 0) result.goals = { H: h, A: a, T: h + a };
  }
  return result;
}
module.exports = async (req, res) => {
  const event = String(req.query && req.query.event || '');
  const league = String(req.query && req.query.league || 'all');
  if (!/^\d{4,20}$/.test(event) || !/^[a-z0-9.-]{1,30}$/i.test(league)) {
    return res.status(400).json({ error: 'Invalid ESPN event or league identifier' });
  }
  const cacheKey = 'betslip:espn:stats:' + league + ':' + event;
  try {
    const cached = await kv(['GET', cacheKey]);
    if (cached) return res.status(200).json(JSON.parse(cached));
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
      try { await kv(['SET', cacheKey, JSON.stringify(empty), 'EX', '30']); } catch (_) {}
      return res.status(200).json(empty);
    }
    const H = teamStats(home), A = teamStats(away), stats = { '90': {} };
    Object.entries(ALIASES).forEach(([metric, aliases]) => {
      const h = findValue(H, aliases), a = findValue(A, aliases);
      if (h == null || a == null) return;
      stats['90'][metric] = { H: h, A: a, T: metric === 'possession' ? 100 : h + a };
    });
    // Cards can be composed from yellow + red only when both values are present for both teams.
    if (!stats['90'].cards && stats['90'].yellowCards && stats['90'].redCards) {
      stats['90'].cards = {
        H: stats['90'].yellowCards.H + stats['90'].redCards.H,
        A: stats['90'].yellowCards.A + stats['90'].redCards.A,
        T: stats['90'].yellowCards.T + stats['90'].redCards.T
      };
    }
    const competition = competitionOf(payload), currentScore = scorePair(competition);
    const snapshotKey = 'betslip:espn:ht:' + league + ':' + event;
    let halftimeSnapshot = null;
    try {
      const rawSnapshot = await kv(['GET', snapshotKey]);
      if (rawSnapshot) halftimeSnapshot = JSON.parse(rawSnapshot);
    } catch (_) {}
    // Capture only when ESPN explicitly labels the event as halftime. If that boundary
    // was missed, first-half and second-half values remain unavailable rather than guessed.
    if (isHalftime(competition)) {
      halftimeSnapshot = { capturedAt: Date.now(), stats: stats['90'], score: currentScore };
      try { await kv(['SET', snapshotKey, JSON.stringify(halftimeSnapshot), 'EX', '21600']); } catch (_) {}
    }
    if (halftimeSnapshot) {
      stats['1H'] = Object.assign({}, halftimeSnapshot.stats || {});
      if (halftimeSnapshot.score) {
        const score = halftimeSnapshot.score;
        stats['1H'].goals = { H: score.H, A: score.A, T: score.H + score.A };
      }
      if (isSecondHalf(competition)) {
        const secondHalf = buildPeriodStats(stats['90'], halftimeSnapshot, currentScore);
        if (Object.keys(secondHalf).length) stats['2H'] = secondHalf;
      }
    }
    const result = {
      provider: 'espn', event, available: Object.keys(stats['90']).length > 0 || Object.keys(stats['1H'] || {}).length > 0 || Object.keys(stats['2H'] || {}).length > 0,
      stats, updatedAt: Date.now(),
      missing: Object.keys(ALIASES).filter((metric) => !stats['90'][metric]),
      periods: { firstHalf: !!stats['1H'], secondHalf: !!stats['2H'], halftimeSnapshotAt: halftimeSnapshot && halftimeSnapshot.capturedAt || null }
    };
    try { await kv(['SET', cacheKey, JSON.stringify(result), 'EX', '15']); } catch (_) {}
    return res.status(200).json(result);
  } catch (error) {
    return res.status(502).json({ provider: 'espn', event, available: false, error: String(error.message || 'ESPN statistics unavailable'), stats: {} });
  }
};

module.exports._internals = { numeric, teamStats, findValue, competitionOf, scorePair, statusText, isHalftime, isSecondHalf, buildPeriodStats };
