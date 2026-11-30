// وب‌هوک تلگرام؛ هر حساب فقط از چت تأییدشده و وب‌هوک دارای secret پاسخ می‌گیرد.
const crypto = require('crypto');
const { kv } = require('./_lib');
const C = require('./_core');
const { EM, hm, dt, call, send, analyze } = require('./_tg');
const KB = {
  keyboard: [
    [{ text: '/bets' }, { text: '/live' }],
    [{ text: '/risk' }, { text: '/summary' }],
    [{ text: '/history' }, { text: '/stats' }],
    [{ text: '/status' }, { text: '/help' }]
  ], resize_keyboard: true
};
const HELP = '🤖 دستورات Betslip\n\n/bets — بلیت‌های فعال\n/bet N یا نام — جزئیات بلیت\n/live — بازی‌های زنده\n/risk — بازی‌های پرخطر\n/summary — خلاصهٔ وضعیت\n/history — بلیت‌های بایگانی‌شده\n/hbet N یا نام — جزئیات بلیت بایگانی‌شده\n/stats — آمار بلیت‌ها\n/status — وضعیت اعلان‌های خودکار';
const B = (i) => i.st === 'lost' ? '❌' : i.st === 'won' ? '🏆' : '▫️';
const cn = (c) => `🟢${c.g} 🔵${c.b} 🟠${c.o} 🔴${c.r} ⚪${c.n}`;
const gm = (x) => !x ? 'نتیجه در دسترس نیست' : x.st === 'pre' ? (x.t ? hm(x.t) : 'شروع نشده') : `${x.h}–${x.a}${x.st === 'in' ? (x.over ? ' (وقت اضافه)' : x.min ? ` (${x.min}′)` : ' (زنده)') : ' (پایان)'}`;
const t0 = (p) => p.x && p.x.t ? new Date(p.x.t).getTime() : 9e15;
const list = (A, historical) => {
  const rows = historical ? A : A.bets;
  if (!rows.length) return historical ? 'بلیت بایگانی‌شده‌ای ندارید.' : 'بلیت فعالی ندارید.';
  return (historical ? '🗂 بلیت‌های بایگانی‌شده' : `🎫 بلیت‌های فعال (${rows.length})`) + '\n\n' +
    rows.slice(0, 30).map((i, k) => `${k + 1}. ${B(i)} ${i.b.name} ×${i.b.odds} · ${dt(i.b.created)}${i.b.res ? ' · ' + (i.b.res === 'won' ? 'برنده' : 'بازنده') : ''}\n   ${cn(i.cnt)} · ~${Math.round(i.pr * 100)}٪`).join('\n') +
    (rows.length > 30 ? '\n… فقط ۳۰ مورد اول نمایش داده شد.' : '') + '\n\nجزئیات: /bet شماره';
};
const detail = (i) => `🎫 ${i.b.name} ×${i.b.odds} · ${dt(i.b.created)}\nمبلغ: ${i.b.stake} · برد احتمالی: ${i.b.win}\n${B(i)} ${cn(i.cnt)} · احتمال تقریبی: ~${Math.round(i.pr * 100)}٪\n\n` +
  [...i.L].sort((p, q) => (p.x && p.x.st === 'in' ? 0 : 1) - (q.x && q.x.st === 'in' ? 0 : 1) || t0(p) - t0(q))
    .map((z) => `${EM[z.c]} ${z.l.home} – ${z.l.away} · ${gm(z.x)}\n   ${C.pickTxt(z.l.pick, z.l)} (${z.l.odds})`).join('\n');
const stats = (data) => {
  const H = (data.bets || []).filter((b) => b.arch && (b.res === 'won' || b.res === 'lost'));
  const W = H.filter((b) => b.res === 'won'), stake = H.reduce((n, b) => n + (+b.stake || 0), 0);
  const returned = W.reduce((n, b) => n + (+b.stake || 0) * (+b.odds || 0), 0);
  return H.length ? `📈 آمار بلیت‌های تمام‌شده (${H.length})\nبرنده: ${W.length} · بازنده: ${H.length - W.length}\nدرصد برد: ${Math.round(W.length / H.length * 100)}٪\nمجموع شرط: ${stake.toFixed(2)}\nبازگشت: ${returned.toFixed(2)}\nسود/زیان: ${(returned - stake).toFixed(2)} USDT` : 'هنوز بلیت تمام‌شده‌ای در تاریخچه نیست.';
};
const safeEqual = (a, b) => {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
};
const readData = async (u) => {
  const raw = await kv(['GET', 'betslip:d:' + u]);
  return raw ? JSON.parse(raw) : { bets: [] };
};
module.exports = async (q, s) => {
  if (q.method !== 'POST') return s.status(200).end();
  let lockKey = '';
  try {
    const u = String((q.query && q.query.u) || '');
    if (!/^[a-zA-Z0-9_-]{1,40}$/.test(u)) return s.status(200).json({ ok: true });
    const rawCfg = await kv(['GET', 'betslip:tgc:' + u]);
    const cfg = rawCfg ? JSON.parse(rawCfg) : null;
    if (!cfg || !cfg.hs || !safeEqual(q.headers['x-telegram-bot-api-secret-token'], cfg.hs)) return s.status(401).end();
    const up = typeof q.body === 'string' ? JSON.parse(q.body) : q.body || {};
    const updateId = Number(up.update_id);
    if (Number.isSafeInteger(updateId) && updateId > 0) {
      const digest = crypto.createHash('sha256').update(u + ':' + updateId).digest('hex');
      lockKey = 'betslip:tg:update:' + digest;
      const claimed = await kv(['SET', lockKey, '1', 'NX', 'EX', '86400']);
      if (!claimed) return s.status(200).json({ ok: true, duplicate: true });
    }
    const cb = up.callback_query, m = cb ? cb.message : up.message;
    if (!m || String(m.chat && m.chat.id) !== String(cfg.chat)) return s.status(200).json({ ok: true });
    if (cb) await call(cfg, 'answerCallbackQuery', { callback_query_id: cb.id });
    const match = cb ? String(cb.data || '').match(/^([a-z]+):(\d+)$/i) : String(m.text || '').trim().match(/^(\/\w+)(?:@\w+)?\s*([\s\S]*)$/);
    if (cb && !match) return s.status(200).json({ ok: true });
    const cmd = cb ? '/' + match[1].toLowerCase() : match ? match[1].toLowerCase() : '/help';
    const arg = cb ? match[2] : match ? match[2].trim() : '';
    if (cmd === '/start' || cmd === '/help') {
      await send(cfg, 'سلام! ربات Betslip آماده است. از دکمه‌های زیر یا /help استفاده کنید.\n\n' + HELP, KB);
      return s.json({ ok: true });
    }
    if (cmd === '/status') {
      const [lastRun, lastRes] = await Promise.all([
        kv(['GET', 'betslip:tg:lastrun:' + u]),
        kv(['GET', 'betslip:tg:lastres:' + u])
      ]);
      const rs = lastRes ? JSON.parse(lastRes) : null;
      await send(cfg, lastRun ? `🛠 آخرین اجرای زمان‌بند: ${Math.round((Date.now() - (+lastRun)) / 60000)} دقیقه پیش\n` + (rs ? (rs.err ? 'خطا: ' + rs.err : `بازی‌ها: ${rs.games} · پیام‌ها: ${rs.sent}`) : 'گزارشی ثبت نشده است.') : 'زمان‌بند هنوز برای این حساب اجرا نشده است.');
      return s.json({ ok: true });
    }
    const data = await readData(u);
    if (cmd === '/stats') { await send(cfg, stats(data)); return s.json({ ok: true }); }
    if (cmd === '/history' || cmd === '/hbet') {
      const archived = (data.bets || []).filter((b) => b.arch).sort((a, b) => (+b.arch || 0) - (+a.arch || 0));
      const E = [];
      const rows = archived.map((b) => {
        const L = (b.legs || []).map((l) => { const x = l.ov ? { h:l.ov.h,a:l.ov.a,w:l.ov.w,st:l.ov.f?'post':'in',min:l.ov.m||45 } : l.fin ? {h:l.fin.h,a:l.fin.a,w:l.fin.w,st:'post'} : null; const [c,d] = C.ev(l.pick,x); return {l,x,c,d}; });
        const cnt={g:0,b:0,o:0,r:0,n:0}; L.forEach(z=>cnt[z.c]++);
        return {b,st:b.res||'open',cnt,pr:b.res==='won'?1:0,L};
      });
      if (cmd === '/history') {
        const keyboard = rows.slice(0, 30).reduce((out, _, i) => { if (i % 5 === 0) out.push([]); out[out.length-1].push({text:String(i+1),callback_data:'hbet:'+ (i+1)}); return out; }, []);
        await send(cfg, list(rows, true), keyboard.length ? {inline_keyboard:keyboard} : undefined);
      } else {
        const item = /^\d+$/.test(arg) ? rows[+arg-1] : arg ? rows.find(z => String(z.b.name||'').toLowerCase().includes(arg.toLowerCase())) : null;
        await send(cfg, item ? detail(item) : 'بلیتی در تاریخچه با این مشخصات پیدا نشد.\n\n' + list(rows, true));
      }
      return s.json({ ok: true });
    }
    const liveBase = String(cfg.base || process.env.SITE_BASE || ('https://' + q.headers.host)).replace(/\/$/, '');
    const response = await fetch(liveBase + '/api/live?apif=1', { signal: AbortSignal.timeout(18000) });
    if (!response.ok) throw new Error('دریافت نتایج زنده ناموفق بود: HTTP ' + response.status);
    const E = (await response.json()).events || [], A = analyze(data, E);
    let message, markup;
    if (cmd === '/bets') {
      message = list(A, false);
      markup = A.bets.length ? { inline_keyboard: A.bets.slice(0, 30).reduce((r, _, k) => { if (k % 5 === 0) r.push([]); r[r.length - 1].push({ text: String(k + 1), callback_data: 'bet:' + (k + 1) }); return r; }, []) } : undefined;
    } else if (cmd === '/bet') {
      const item = /^\d+$/.test(arg) ? A.bets[+arg - 1] : arg ? A.bets.find((z) => String(z.b.name || '').toLowerCase().includes(arg.toLowerCase())) : null;
      message = item ? detail(item) : 'بلیتی با این شماره یا نام پیدا نشد.\n\n' + list(A, false);
    } else if (cmd === '/live') {
      const G = Object.values(A.games).filter((g) => g.x && g.x.st === 'in');
      message = G.length ? '🔴 بازی‌های زنده:\n\n' + G.map((g) => `⚽ ${g.l.home} ${gm(g.x)} ${g.l.away}\n` + g.rows.map((r) => `   ${EM[r.c]} ${r.b.name}: ${C.pickTxt(r.l.pick, r.l)}`).join('\n')).join('\n\n') : 'اکنون بازی زنده‌ای در بلیت‌های فعال نیست.';
    } else if (cmd === '/risk') {
      const R = Object.values(A.games).map((g) => ({g,open:g.rows.filter(r=>A.st[r.b.id]!=='lost'),sev:g.rows.some(r=>r.c==='r')?5:g.rows.some(r=>r.c==='o')?4:g.rows.some(r=>r.c==='n')?3:g.rows.some(r=>r.c==='b')?2:1})).filter(x=>x.sev>=2).sort((a,b)=>b.sev-a.sev);
      message = R.length ? '⚠️ بازی‌های نیازمند توجه:\n\n' + R.slice(0,12).map(x=>`${x.sev===5?'🔴 بحرانی':x.sev===4?'🟠 نزدیک':x.sev===3?'⚪ در انتظار':'🔵 مطابق پیش‌بینی'} · ${x.g.l.home} – ${x.g.l.away} · ${gm(x.g.x)}\n`+x.open.slice(0,6).map(r=>`   ${EM[r.c]} ${r.b.name}: ${C.pickTxt(r.l.pick,r.l)}`).join('\n')).join('\n\n') : '✅ بازی پرخطری وجود ندارد.';
    } else if (cmd === '/summary') {
      const G = Object.values(A.games).filter(g=>g.x&&g.x.st==='in');
      message = (G.length ? '🔴 بازی‌های زنده:\n' + G.map(g=>`${g.l.home} ${gm(g.x)} ${g.l.away}`).join('\n') : 'اکنون بازی زنده‌ای نیست.') + '\n\n' + list(A,false);
    } else message = HELP;
    await send(cfg, message, markup);
    return s.json({ ok: true });
  } catch (e) {
    if (lockKey) { try { await kv(['DEL', lockKey]); } catch (_) {} }
    return s.status(500).json({ error: String(e.message || e) });
  }
};
