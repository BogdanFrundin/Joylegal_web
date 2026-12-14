# JOY LEGAL — сайт

Статический лендинг (index.html + img/) и функция `api/lead.js`, которая отправляет заявки с формы в Telegram.

Переменные окружения в Vercel:
- `TG_BOT_TOKEN` — токен бота от @BotFather
- `TG_CHAT_ID` — ID чата/группы для заявок

Без них форма открывает WhatsApp с готовым текстом.
