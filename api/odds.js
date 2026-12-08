const { oddsPapi, cached, user } = require('./_providers');

module.exports = async (req, res) => {
  const account = await user(req);
  if (!account) return res.status(401).json({ error: 'unauthorized' });
  const query = req.query || {};
  const action = String(query.action || 'sports');
  try {
    let result;
    if (action === 'sports') {
      result = await cached('betslip:provider:oddspapi:sports', 86400, () => oddsPapi('sports'));
    } else if (action === 'fixtures') {
      const sportId = Number(query.sportId || 10);
      const from = String(query.from || new Date().toISOString());
      const to = String(query.to || new Date(Date.now() + 864e5).toISOString());
      if (!Number.isInteger(sportId) || sportId < 1 || !Number.isFinite(Date.parse(from)) || !Number.isFinite(Date.parse(to)) || Date.parse(to) <= Date.parse(from) || Date.parse(to) - Date.parse(from) > 48 * 3600e3) {
        return res.status(400).json({ error: 'invalid_fixture_query', maxWindowHours: 48 });
      }
      result = await cached('betslip:provider:oddspapi:fixtures:' + sportId + ':' + from + ':' + to, 120, () => oddsPapi('fixtures', { sportId, from, to, hasOdds: query.hasOdds }));
    } else if (action === 'odds') {
      const fixtureId = String(query.fixtureId || '');
      if (!/^id[0-9]+$/.test(fixtureId)) return res.status(400).json({ error: 'invalid_fixture_id' });
      const bookmakers = String(query.bookmakers || '').slice(0, 300);
      result = await cached('betslip:provider:oddspapi:odds:' + fixtureId + ':' + bookmakers, 30, () => oddsPapi('odds', { fixtureId, bookmakers }));
    } else {
      return res.status(400).json({ error: 'unsupported_action', supported: ['sports', 'fixtures', 'odds'] });
    }
    res.setHeader('Cache-Control', 'private, max-age=20');
    return res.json({ provider: 'oddspapi', action, data: result });
  } catch (error) {
    return res.status(502).json({ error: 'provider_unavailable', provider: 'oddspapi', message: String(error.message || error) });
  }
};
