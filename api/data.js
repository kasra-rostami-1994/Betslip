const { kv, user } = require('./_lib');

const parseStore = (value) => {
  if (!value) return { bets: [] };
  const data = JSON.parse(value);
  if (Array.isArray(data)) return { bets: data };
  if (data && Array.isArray(data.bets)) return data;
  if (data && Array.isArray(data.records)) return { ...data, bets: data.records };
  return { bets: [] };
};
const validRecord = (r) => r && typeof r === 'object' && typeof r.id === 'string' && r.id.length > 0;

module.exports = async (q, s) => {
  try {
    const u = await user(q);
    if (!u) return s.status(401).json({ error: 'unauthorized' });
    const k = 'betslip:d:' + u;

    if (q.method === 'GET') {
      const data = parseStore(await kv(['GET', k]));
      // The browser's established contract is { records }; retain { bets } in Redis for older clients.
      return s.setHeader('Cache-Control', 'no-store'), s.json({ records: data.bets });
    }

    if (q.method === 'PUT') {
      const body = typeof q.body === 'string' ? JSON.parse(q.body) : (q.body || {});
      const current = parseStore(await kv(['GET', k]));
      let next;

      // Current browser sends incremental { up, rm }; older clients may send a full { bets } snapshot.
      if (Array.isArray(body.up) && Array.isArray(body.rm)) {
        const byId = new Map(current.bets.filter(validRecord).map((r) => [r.id, r]));
        for (const id of body.rm) if (typeof id === 'string') byId.delete(id);
        for (const record of body.up) {
          if (!validRecord(record)) return s.status(400).json({ error: 'invalid record in up' });
          byId.set(record.id, record);
        }
        next = [...byId.values()];
      } else if (Array.isArray(body.bets)) {
        if (!body.bets.every(validRecord)) return s.status(400).json({ error: 'invalid record in bets' });
        next = body.bets;
      } else if (Array.isArray(body.records)) {
        if (!body.records.every(validRecord)) return s.status(400).json({ error: 'invalid record in records' });
        next = body.records;
      } else {
        return s.status(400).json({ error: 'expected { up, rm } or { bets }' });
      }

      const ok = (x) => typeof x === 'string' && /^[0-9a-f]{24}$/i.test(x);
      const prevShares = current.bets.map((x) => x && x.share).filter(ok);
      const nextShares = next.map((x) => x.share).filter(ok);
      await kv(['SET', k, JSON.stringify({ bets: next })]);
      for (const token of nextShares) await kv(['SET', 'betslip:share:' + token, u]);
      for (const token of prevShares) if (!nextShares.includes(token)) await kv(['DEL', 'betslip:share:' + token]);
      return s.json({ ok: 1, count: next.length });
    }

    return s.status(405).end();
  } catch (e) {
    return s.status(500).json({ error: String(e.message || e) });
  }
};
