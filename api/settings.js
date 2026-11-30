const { kv, user, rand } = require('./_lib');
const { call } = require('./_tg');
const CMDS = [
  ['start', 'شروع و منوی ربات'], ['help', 'راهنمای دستورات'],
  ['bets', 'فهرست بلیت‌های فعال'], ['bet', 'جزئیات یک بلیت'],
  ['live', 'بازی‌های زنده'], ['risk', 'بازی‌های پرخطر'],
  ['summary', 'خلاصه وضعیت'], ['history', 'بلیت‌های بایگانی‌شده'],
  ['hbet', 'جزئیات بلیت بایگانی‌شده'], ['stats', 'آمار بلیت‌ها'],
  ['status', 'وضعیت اعلان‌های خودکار']
];
const read = async (key) => {
  const raw = await kv(['GET', key]);
  return raw ? JSON.parse(raw) : null;
};
module.exports = async (q, s) => {
  const u = await user(q);
  if (!u) return s.status(401).json({ error: 'unauthorized' });
  const k = 'betslip:tgc:' + u;
  try {
    const cur = (await read(k)) || {};
    if (q.method === 'GET') {
      const [lastRun, lastRes] = await Promise.all([
        kv(['GET', 'betslip:tg:lastrun:' + u]),
        read('betslip:tg:lastres:' + u)
      ]);
      let webhook = null;
      if (cur.token) {
        try {
          const info = await call(cur, 'getWebhookInfo', {});
          const w = info.result || {};
          webhook = {
            active: !!w.url,
            url: String(w.url || ''),
            pending: Number(w.pending_update_count) || 0,
            lastErrorDate: Number(w.last_error_date) || 0,
            lastError: String(w.last_error_message || ''),
            allowedUpdates: Array.isArray(w.allowed_updates) ? w.allowed_updates : []
          };
        } catch (e) { webhook = { error: String(e.message || e) }; }
      }
      return s.json({
        chat: cur.chat || '', on: !!cur.on, hasToken: !!cur.token,
        hook: !!cur.hs, st: cur.st !== false, gl: cur.gl !== false,
        en: cur.en !== false, sum: cur.sum == null ? 15 : cur.sum,
        lastRun: +lastRun || 0, lastRes, webhook
      });
    }
    if (q.method !== 'PUT') return s.status(405).end();
    const b = typeof q.body === 'string' ? JSON.parse(q.body) : q.body || {};
    if (b.disconnect) {
      if (cur.token && cur.hs) {
        try { await call(cur, 'deleteWebhook', { drop_pending_updates: false }); }
        catch (e) { return s.status(502).json({ error: 'قطع وب‌هوک ناموفق بود: ' + e.message }); }
      }
      delete cur.hs; delete cur.base;
      await kv(['SET', k, JSON.stringify(cur)]);
      return s.json({ ok: true, disconnected: true, msg: 'وب‌هوک ربات قطع شد.' });
    }
    const token = String(b.token || '').trim() || cur.token || '';
    const chat = String(b.chat || '').trim();
    if (!chat || !/^-?\d{1,20}$/.test(chat)) return s.status(400).json({ error: 'شناسهٔ عددی Chat ID را وارد کنید.' });
    const cfg = {
      ...cur, token, chat, on: !!b.on,
      st: b.st !== false, gl: b.gl !== false, en: b.en !== false,
      sum: [0, 15, 30, 60].includes(+b.sum) ? +b.sum : 15
    };
    if (!token) return s.status(400).json({ error: 'توکن ربات را وارد کنید.' });
    if (b.hook || b.test) {
      try { await call(cfg, 'getMe', {}); }
      catch (e) { return s.status(400).json({ error: 'توکن ربات معتبر نیست: ' + e.message }); }
    }
    if (b.hook) {
      const base = String(process.env.SITE_BASE || b.base || '').replace(/\/$/, '');
      if (!/^https:\/\//i.test(base)) return s.status(400).json({ error: 'آدرس پایهٔ سایت باید HTTPS باشد.' });
      cfg.hs = cur.hs || rand(24);
      cfg.base = base;
    }
    await kv(['SET', k, JSON.stringify(cfg)]);
    if (cfg.on) await kv(['SADD', 'betslip:tg', u]);
    else await kv(['SREM', 'betslip:tg', u]);
    if (b.hook) {
      const url = cfg.base + '/api/telegram?u=' + encodeURIComponent(u);
      try {
        await call(cfg, 'setWebhook', {
          url, secret_token: cfg.hs,
          allowed_updates: ['message', 'callback_query'],
          drop_pending_updates: false
        });
      } catch (e) {
        delete cfg.hs; delete cfg.base;
        await kv(['SET', k, JSON.stringify(cfg)]);
        return s.status(502).json({ error: 'ثبت وب‌هوک تلگرام ناموفق بود: ' + e.message });
      }
      try {
        await call(cfg, 'setMyCommands', {
          commands: CMDS.map(([command, description]) => ({ command, description }))
        });
        return s.json({ ok: true, msg: 'وب‌هوک و فهرست دستورات ربات فعال شدند. در تلگرام /start را بزنید.' });
      } catch (e) {
        return s.json({ ok: true, warning: true, msg: 'وب‌هوک فعال شد، اما منوی دستورات خودکار به‌روزرسانی نشد. دستورات را می‌توانید دستی وارد کنید.' });
      }
    }
    if (b.test) {
      try {
        await call(cfg, 'sendMessage', {
          chat_id: cfg.chat, text: '✅ اتصال Betslip به تلگرام برقرار است.'
        });
        return s.json({ ok: true, msg: 'پیام آزمایشی ارسال شد.' });
      } catch (e) { return s.status(502).json({ error: 'ارسال پیام آزمایشی ناموفق بود: ' + e.message }); }
    }
    return s.json({ ok: true, msg: 'تنظیمات ذخیره شد.' });
  } catch (e) {
    return s.status(500).json({ error: String(e.message || e) });
  }
};
