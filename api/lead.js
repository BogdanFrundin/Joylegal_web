// Vercel serverless function: receives the site form and forwards it to a Telegram chat.
// Needs two Environment Variables in Vercel (Project → Settings → Environment Variables):
//   TG_BOT_TOKEN  — token from @BotFather
//   TG_CHAT_ID    — id of the chat/group where leads should arrive (e.g. -100...)
// If they are missing, the function answers 503 and the site falls back to WhatsApp.

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const html = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }

  const token = process.env.TG_BOT_TOKEN;
  const chatId = process.env.TG_CHAT_ID;
  if (!token || !chatId) return res.status(503).json({ ok: false, error: 'not_configured' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 30);
  const service = clean(body.service, 80);
  const lang = clean(body.lang, 4);
  const country = clean(body.country, 4).toUpperCase();

  const digits = phone.replace(/\D/g, '');
  if (!name || digits.length < 7) return res.status(400).json({ ok: false, error: 'invalid' });

  const text =
    '🎯 <b>Новая заявка с сайта JOY LEGAL</b>\n' +
    '━━━━━━━━━━━━━━━\n' +
    `👤 Имя: ${html(name)}\n` +
    `📞 Телефон: ${html(phone)}${country ? ` (${html(country)})` : ''}\n` +
    `📄 Услуга: ${html(service || '—')}\n` +
    `🌐 Язык сайта: ${html(lang || '—')}\n` +
    `💬 WhatsApp: https://wa.me/${digits}`;

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    });
    if (!r.ok) return res.status(502).json({ ok: false, error: 'telegram' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false, error: 'network' });
  }
};
