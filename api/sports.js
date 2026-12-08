const { nbaGames, collegeFootballGames, cached, user } = require('./_providers');

module.exports = async (req, res) => {
  const account = await user(req);
  if (!account) return res.status(401).json({ error: 'unauthorized' });
  const query = req.query || {};
  const sport = String(query.sport || 'basketball').toLowerCase();
  try {
    let events;
    if (sport === 'basketball' || sport === 'nba') {
      const from = String(query.from || new Date().toISOString().slice(0, 10));
      const to = String(query.to || from);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || Date.parse(to) - Date.parse(from) > 7 * 864e5) {
        return res.status(400).json({ error: 'invalid_date_range', maxDays: 7 });
      }
      events = await cached('betslip:provider:bdl:' + from + ':' + to, 120, () => nbaGames({ from, to }));
      res.setHeader('Cache-Control', 'private, max-age=30');
      return res.json({ sport: 'basketball', provider: 'balldontlie', events });
    }
    if (sport === 'american-football' || sport === 'college-football' || sport === 'cfb') {
      const year = Number(query.year) || new Date().getUTCFullYear();
      const week = query.week ? Number(query.week) : undefined;
      if (!Number.isInteger(year) || year < 2000 || year > new Date().getUTCFullYear() + 1 || (week !== undefined && (!Number.isInteger(week) || week < 1 || week > 25))) {
        return res.status(400).json({ error: 'invalid_season_or_week' });
      }
      events = await cached('betslip:provider:cfbd:' + year + ':' + (week || 'all'), 3600, () => collegeFootballGames({ year, week }));
      res.setHeader('Cache-Control', 'private, max-age=60');
      return res.json({ sport: 'american-football', provider: 'collegefootballdata', events });
    }
    return res.status(400).json({ error: 'unsupported_sport', supported: ['basketball', 'american-football'] });
  } catch (error) {
    return res.status(502).json({ error: 'provider_unavailable', provider: sport, message: String(error.message || error) });
  }
};
