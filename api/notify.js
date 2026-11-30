// موتور اعلان تلگرام؛ وضعیت هر کاربر مستقل ذخیره می‌شود و ارسال ناموفق state را جلو نمی‌برد.
const { kv, user, rand } = require('./_lib');
const C = require('./_core');
const { EM, hm, send, pick } = require('./_tg');
const parse = (v, fallback) => { try { return v ? JSON.parse(v) : fallback; } catch (_) { return fallback; } };
const liveBase = (cfg, host) => String(cfg.base || process.env.SITE_BASE || ('https://' + host)).replace(/\/$/, '');
const release = async (key, owner) => {
  try {
    await kv(['EVAL', "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end", '1', key, owner]);
  } catch (_) {}
};
module.exports = async (q, s) => {
  const sec = process.env.CRON_SECRET;
  const cron = !!sec && (q.headers.authorization === 'Bearer ' + sec || (q.query && q.query.key === sec));
  const me = cron ? null : await user(q);
  if (!cron && !me) return s.status(401).end();
  const users = cron ? (await kv(['SMEMBERS', 'betslip:tg'])) || [] : [me];
  const auto = !cron && !!q.query && q.query.auto === '1';
  const force = !cron && !auto;
  const out = { users: users.length, events: 0, games: 0, live: 0, missing: 0, sent: 0, skipped: 0, errors: 0 };
  if (!users.length) return s.json(out);
  try {
    const firstCfg = parse(await kv(['GET', 'betslip:tgc:' + users[0]]), {});
    const base = liveBase(firstCfg, q.headers.host);
    const response = await fetch(base + '/api/live?apif=1', { signal: AbortSignal.timeout(19000) });
    if (!response.ok) throw new Error('Live API HTTP ' + response.status);
    const E = (await response.json()).events || [];
    out.events = E.length;
    const now = Date.now();
    for (const u of users) {
      const cfg = parse(await kv(['GET', 'betslip:tgc:' + u]), null);
      if (!cfg || !cfg.token || !cfg.chat || (!force && !cfg.on)) { out.skipped++; continue; }
      const lockKey = 'betslip:tg:lock:' + u, lockOwner = rand(16);
      const acquired = await kv(['SET', lockKey, lockOwner, 'NX', 'EX', '40']);
      if (!acquired) { out.skipped++; continue; }
      try {
        const O = { st: cfg.st !== false, gl: cfg.gl !== false, en: cfg.en !== false, sum: cfg.sum == null ? 15 : +cfg.sum };
        const rawData = await kv(['GET', 'betslip:d:' + u]);
        const data = parse(rawData, { bets: [] });
        const key = 'betslip:ns:' + u, prev = parse(await kv(['GET', key]), null);
        const next = { g: {}, b: {}, sumAt: (prev && prev.sumAt) || 0 };
        const msgs = [], games = {}, info = [];
        (data.bets || []).filter((b) => !b.arch || (b.auto && now - b.arch < 36e5)).forEach((b) => {
          let dead = false, all = true, pr = 1;
          const cnt = { g: 0, b: 0, o: 0, r: 0, n: 0 };
          (b.legs || []).forEach((l) => {
            const x = pick(l, E), [c, d] = C.ev(l.pick, x);
            if (d) dead = true;
            if (c !== 'g') { all = false; pr /= Math.max(1, +l.odds || 1); }
            cnt[c] = (cnt[c] || 0) + 1;
            const k = l.home + '|' + l.away, g = games[k] || (games[k] = { l, x, rows: [] });
            g.rows.push({ b, l, c, d });
          });
          const st = dead ? 'lost' : all ? 'won' : 'open';
          next.b[b.id] = st;
          if (!b.arch) info.push({ b, st, cnt, pr: dead ? 0 : all ? 1 : pr });
          const pv = prev && prev.b && prev.b[b.id];
          if (pv && pv !== st && st !== 'open') msgs.push(st === 'won' ? `🏆 بلیت «${b.name}» برنده شد! (برد: ${b.win})` : `❌ بلیت «${b.name}» باخت.`);
        });
        Object.entries(games).forEach(([k, g]) => {
          const x = g.x;
          out.games++;
          if (!x) { out.missing++; return; }
          if (x.st === 'in') out.live++;
          const cur = { s: x.st + (x.over ? '*' : ''), h: +x.h || 0, a: +x.a || 0, n: (x.goals || []).length };
          next.g[k] = cur;
          const pv = prev && prev.g && prev.g[k];
          if (!pv) return;
          const sc = `${g.l.home} ${cur.h}–${cur.a} ${g.l.away}`;
          const rows = g.rows.filter((r) => next.b[r.b.id] !== 'lost' || r.d);
          const lines = rows.map((r) => `${EM[r.c]} ${r.b.name}: ${C.pickTxt(r.l.pick, r.l)}`).join('\n');
          const fin = (z) => String(z || '').startsWith('post');
          if (O.st && pv.s === 'pre' && cur.s !== 'pre') msgs.push(`🟢 شروع بازی\n${g.l.home} – ${g.l.away}\n${lines}`);
          if (O.gl && (cur.h > pv.h || cur.a > pv.a)) {
            const goals = (x.goals || []).slice(pv.n);
            const scorer = goals.length ? goals.map((z) => `${z.m || ''} ${z.n || ''}${z.f === 'P' ? ' (پنالتی)' : z.f === 'OG' ? ' (گل به خودی)' : ''}`.trim()).join('، ') : 'گل جدید ثبت شد';
            msgs.push(`⚽ ${scorer}\n${sc}${x.min ? ` (${x.min}′)` : ''}\n${lines}`);
          } else if (O.gl && (cur.h < pv.h || cur.a < pv.a)) msgs.push(`↩️ گل لغو شد (VAR)\n${sc}\n${lines}`);
          if (O.en && !fin(pv.s) && fin(cur.s)) msgs.push(`🏁 پایان بازی${x.aet ? ' (پس از وقت اضافه؛ نتیجهٔ وقت قانونی)' : ''}\n${sc}\n${lines}`);
          else if (O.en && pv.s === 'in' && cur.s === 'in*') msgs.push(`⏱ پایان ۹۰ دقیقه؛ بازی به وقت اضافه رفت\n${sc}\n${lines}`);
        });
        const due = O.sum > 0 && (force || (prev && now - next.sumAt >= O.sum * 60000 - 30000));
        if (due || force) {
          const G = Object.values(games).filter((g) => g.x);
          const live = G.filter((g) => g.x.st === 'in');
          const soon = G.filter((g) => g.x.st === 'pre' && g.x.t && new Date(g.x.t) - now < 60 * 60000 && new Date(g.x.t) - now > -30 * 60000);
          if (live.length || soon.length || force) {
            msgs.push(`📊 خلاصهٔ وضعیت · ${hm(now)}`);
            if (live.length) msgs.push('🔴 بازی‌های زنده:\n' + live.map((g) => {
              const c = { g: 0, b: 0, o: 0, r: 0, n: 0 };
              g.rows.filter((r) => next.b[r.b.id] !== 'lost' || r.d).forEach((r) => c[r.c]++);
              return `⚽ ${g.l.home} ${g.x.h}–${g.x.a} ${g.l.away}${g.x.min ? ` (${g.x.min}′)` : ''}\n   ` + Object.keys(c).filter((z) => c[z]).map((z) => EM[z] + '×' + c[z]).join(' ');
            }).join('\n'));
            if (soon.length) msgs.push('⏰ به‌زودی:\n' + soon.map((g) => `${hm(g.x.t)}  ${g.l.home} – ${g.l.away}`).join('\n'));
            msgs.push('🎫 بلیت‌ها:\n' + (info.length ? info.sort((a, b) => (b.st === 'lost' ? 100 : b.st === 'won' ? -10 : b.cnt.r * 3 + b.cnt.o * 2) - (a.st === 'lost' ? 100 : a.st === 'won' ? -10 : a.cnt.r * 3 + a.cnt.o * 2)).map((i) => `${i.st === 'lost' ? '❌' : i.st === 'won' ? '🏆' : '▫️'} ${i.b.name}: 🟢${i.cnt.g} 🔵${i.cnt.b} 🟠${i.cnt.o} 🔴${i.cnt.r} ⚪${i.cnt.n} · ~${Math.round(i.pr * 100)}٪`).join('\n') : 'بلیت فعالی وجود ندارد.'));
            next.sumAt = now;
          }
        }
        if (msgs.length) {
          await send(cfg, msgs.join('\n\n'));
          out.sent += msgs.length;
        }
        await kv(['SET', key, JSON.stringify(next)]);
        await kv(['SET', 'betslip:tg:lastrun:' + u, String(now)]);
        await kv(['SET', 'betslip:tg:lastres:' + u, JSON.stringify({ at: now, games: Object.keys(games).length, live: Object.values(games).filter(g => g.x && g.x.st === 'in').length, missing: Object.values(games).filter(g => !g.x).length, sent: msgs.length })]);
      } catch (e) {
        out.errors++;
        await kv(['SET', 'betslip:tg:lastrun:' + u, String(now)]);
        await kv(['SET', 'betslip:tg:lastres:' + u, JSON.stringify({ at: now, err: String(e.message || e) })]);
      } finally { await release(lockKey, lockOwner); }
    }
    if (cron) {
      await kv(['SET', 'betslip:lastrun', String(now)]);
      await kv(['SET', 'betslip:lastres', JSON.stringify({ ...out, at: now })]);
    }
    return s.json(out);
  } catch (e) {
    if (cron) {
      try { await kv(['SET', 'betslip:lastres', JSON.stringify({ err: String(e.message || e), at: Date.now() })]); } catch (_) {}
    }
    return s.status(500).json({ error: String(e.message || e) });
  }
};
