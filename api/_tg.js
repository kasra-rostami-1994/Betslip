// ابزارهای مشترک تلگرام: ارتباط امن، ارسال پیام و تحلیل بلیت‌ها
const C = require('./_core');
const EM = { g: '🟢', b: '🔵', o: '🟠', r: '🔴', n: '⚪' };
const TZ = process.env.TIMEZONE || 'Europe/Istanbul';
const hm = (t) => new Date(t).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
const dt = (t) => new Date(t).toLocaleDateString('fa-IR', { timeZone: TZ });
const call = async (cfg, method, body) => {
  if (!cfg || !cfg.token) throw new Error('توکن ربات تنظیم نشده است');
  const r = await fetch('https://api.telegram.org/bot' + cfg.token + '/' + method, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body || {}), signal: AbortSignal.timeout(10000)
  });
  let j; try { j = await r.json(); } catch (_) { throw new Error('پاسخ نامعتبر از تلگرام'); }
  if (!r.ok || !j.ok) {
    const e = new Error(j.description || ('Telegram HTTP ' + r.status));
    e.telegram = true; e.errorCode = j.error_code || r.status; throw e;
  }
  return j;
};
const send = async (cfg, text, markup) => {
  const source = String(text || '‎');
  const lines = source.split('\n'), parts = [];
  let cur = '';
  for (const line0 of lines) {
    let line = line0;
    while (line.length > 3900) {
      if (cur) { parts.push(cur); cur = ''; }
      parts.push(line.slice(0, 3900)); line = line.slice(3900);
    }
    if (cur && (cur + '\n' + line).length > 3900) { parts.push(cur); cur = line; }
    else cur = cur ? cur + '\n' + line : line;
  }
  if (cur || !parts.length) parts.push(cur || '‎');
  for (let i = 0; i < parts.length; i++) {
    await call(cfg, 'sendMessage', {
      chat_id: cfg.chat, text: parts[i],
      ...(markup && i === parts.length - 1 ? { reply_markup: markup } : {})
    });
  }
  return true;
};
const pick = (l, E) => {
  if (l.ov) return { h: l.ov.h, a: l.ov.a, w: l.ov.w, st: l.ov.f ? 'post' : 'in', min: l.ov.m || 45 };
  if (l.fin) return { h: l.fin.h, a: l.fin.a, w: l.fin.w, st: 'post' };
  const matches = (E || []).filter((e) => C.mt(l, e));
  if (!matches.length) return null;
  matches.sort((a, b) => {
    const rank = (x) => x.st === 'in' ? 0 : x.st === 'post' ? 1 : 2;
    return rank(a) - rank(b) || (Number(a.p) || 99) - (Number(b.p) || 99);
  });
  const v = matches[0];
  return v.st === 'post' && v.t && new Date(v.t) > Date.now() + 60000 ? { ...v, st: 'pre' } : v;
};
const analyze = (data, E) => {
  const games = {}, bets = [], st = {};
  (data.bets || []).filter((b) => !b.arch).sort((a, b) => (+a.created || 0) - (+b.created || 0)).forEach((b) => {
    const L = (b.legs || []).map((l) => { const x = pick(l, E), [c, d] = C.ev(l.pick, x); return { l, x, c, d }; });
    if (!b.keep && L.some((z) => z.d && z.x && (z.x.st === 'post' || z.x.over))) return;
    let dead = false, all = true, pr = 1;
    const cnt = { g: 0, b: 0, o: 0, r: 0, n: 0 };
    L.forEach((z) => {
      if (z.d) dead = true;
      if (z.c !== 'g') { all = false; pr /= Math.max(1, +z.l.odds || 1); }
      cnt[z.c] = (cnt[z.c] || 0) + 1;
      const k = z.l.home + '|' + z.l.away;
      const g = games[k] || (games[k] = { l: z.l, x: z.x, rows: [] });
      g.rows.push({ b, l: z.l, c: z.c, d: z.d });
    });
    st[b.id] = dead ? 'lost' : all ? 'won' : 'open';
    bets.push({ b, st: st[b.id], cnt, pr: dead ? 0 : all ? 1 : pr, L });
  });
  return { games, bets, st };
};
module.exports = { EM, hm, dt, call, send, pick, analyze };
